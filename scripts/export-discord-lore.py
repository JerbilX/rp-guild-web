#!/usr/bin/env python3
"""Read-only Discord lore & editorial channel exporter.

Reads DISCORD_BOT_TOKEN and DISCORD_GUILD_ID from ~/.config/discord-lore.env
(never prints credentials or IDs). Exports selected channels (plus public
active/archived threads and forum posts) to JSON and Markdown outside the repo.
"""

from __future__ import annotations

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ENV_PATH = Path(os.path.expanduser("~/.config/discord-lore.env"))
DEFAULT_OUT_DIR = Path(os.path.expanduser("~/.cache/sentinel-discord-lore"))

TARGET_CHANNEL_NAMES = [
    "lore-reading-room",
    "storytime",
    "letters-and-notes",
    "rumor-mill",
    "dwarven-puzzle-box",
    "ranks",
    "rules-of-rp",
    "welcome-channel",
    "in-game-events",
    "the-hunt",
    "character-profiles",
]


def load_env(path: Path) -> dict[str, str]:
    if not path.is_file():
        raise SystemExit(
            f"ERROR: Missing env file {path}. Expected DISCORD_BOT_TOKEN and DISCORD_GUILD_ID."
        )
    values: dict[str, str] = {}
    with path.open("r", encoding="utf-8") as f:
        for raw_line in f:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            values[key.strip()] = val.strip().strip('"').strip("'")
    return values


def require_env(values: dict[str, str], key: str) -> str:
    val = values.get(key, "")
    if not val or val == "tu_token_aqui":
        raise SystemExit(f"ERROR: {key} is missing or still a placeholder in {ENV_PATH}.")
    return val


ENV = load_env(ENV_PATH)
TOKEN = require_env(ENV, "DISCORD_BOT_TOKEN")
GUILD_ID = require_env(ENV, "DISCORD_GUILD_ID")
HEADERS = {
    "Authorization": f"Bot {TOKEN}",
    "User-Agent": "SentinelLoreExporter (local-readonly, 1.0)",
}


def api_get(path: str, params: dict | None = None):
    url = f"https://discord.com/api/v10{path}"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    while True:
        req = urllib.request.Request(url, headers=HEADERS)
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                body = json.loads(e.read().decode("utf-8", errors="replace") or "{}")
                wait = float(body.get("retry_after", 2.0)) + 0.25
                time.sleep(wait)
                continue
            body = e.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"HTTP {e.code} on {path}: {body}") from e


def fetch_all_messages(channel_id: str) -> list[dict]:
    messages: list[dict] = []
    before: str | None = None
    while True:
        params: dict[str, str | int] = {"limit": 100}
        if before:
            params["before"] = before
        batch = api_get(f"/channels/{channel_id}/messages", params)
        if not batch:
            break
        messages.extend(batch)
        if len(batch) < 100:
            break
        before = batch[-1]["id"]
        time.sleep(0.15)
    messages.sort(key=lambda m: int(m["id"]))
    return messages


def fetch_archived_public_threads(channel_id: str) -> list[dict]:
    threads: list[dict] = []
    before: str | None = None
    while True:
        params: dict[str, str | int] = {"limit": 100}
        if before:
            params["before"] = before
        try:
            data = api_get(f"/channels/{channel_id}/threads/archived/public", params)
        except RuntimeError as e:
            if "HTTP 403" in str(e) or "HTTP 400" in str(e):
                return threads
            raise
        batch = data.get("threads", [])
        threads.extend(batch)
        if not data.get("has_more") or not batch:
            break
        before = batch[-1].get("thread_metadata", {}).get("archive_timestamp")
        if not before:
            break
    return threads


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9\-_]+", "-", text)
    return text.strip("-") or "untitled"


def format_message_md(msg: dict) -> str:
    author = msg.get("author", {})
    name = author.get("global_name") or author.get("username") or "unknown"
    ts = msg.get("timestamp", "")[:19].replace("T", " ")
    lines = [f"### {name} — `{ts}`"]
    content = (msg.get("content") or "").strip()
    if content:
        lines.append(content)
    for emb in msg.get("embeds", []):
        title = emb.get("title")
        desc = emb.get("description")
        url = emb.get("url")
        if title or desc:
            lines.append(f"> **Embed:** {title or ''}")
            if desc:
                for dl in desc.splitlines():
                    lines.append(f"> {dl}")
            if url:
                lines.append(f"> URL: {url}")
    for att in msg.get("attachments", []):
        lines.append(f"- Attachment: [{att.get('filename')}]({att.get('url')})")
    return "\n\n".join(lines)


def write_markdown(path: Path, title: str, subtitle: str, messages: list[dict]) -> None:
    parts = [f"# {title}", f"*{subtitle}* — {len(messages)} messages"]
    for m in messages:
        parts.append(format_message_md(m))
    path.write_text("\n\n---\n\n".join(parts) + "\n", encoding="utf-8")


def main() -> None:
    out_dir = Path(sys.argv[1]).expanduser().resolve() if len(sys.argv) > 1 else DEFAULT_OUT_DIR
    out_dir.mkdir(parents=True, exist_ok=True)
    channels = api_get(f"/guilds/{GUILD_ID}/channels")
    active_threads = api_get(f"/guilds/{GUILD_ID}/threads/active").get("threads", [])
    active_by_parent: dict[str, list[dict]] = {}
    for th in active_threads:
        pid = th.get("parent_id")
        if pid:
            active_by_parent.setdefault(pid, []).append(th)

    by_name = {c["name"]: c for c in channels if c["type"] != 4}
    summary_rows: list[str] = []

    for cname in TARGET_CHANNEL_NAMES:
        ch = by_name.get(cname)
        if not ch:
            summary_rows.append(f"- `#{cname}`: NOT FOUND")
            continue

        cid = ch["id"]
        ctype = ch["type"]
        topic = (ch.get("topic") or "").strip()
        ch_dir = out_dir / slugify(cname)
        ch_dir.mkdir(parents=True, exist_ok=True)

        if ctype != 15:
            try:
                msgs = fetch_all_messages(cid)
            except RuntimeError as e:
                summary_rows.append(f"- `#{cname}`: ERROR ({e})")
                continue
            (ch_dir / "messages.json").write_text(
                json.dumps(msgs, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            write_markdown(
                ch_dir / "messages.md",
                f"#{cname}",
                topic or f"Channel ID {cid}",
                msgs,
            )
            date_range = ""
            if msgs:
                date_range = f" ({msgs[0]['timestamp'][:10]} → {msgs[-1]['timestamp'][:10]})"
            summary_rows.append(f"- `#{cname}`: {len(msgs)} messages{date_range}")

        seen_threads: dict[str, dict] = {}
        for th in active_by_parent.get(cid, []):
            seen_threads[th["id"]] = th
        for th in fetch_archived_public_threads(cid):
            seen_threads[th["id"]] = th

        if seen_threads:
            th_dir = ch_dir / "threads"
            th_dir.mkdir(parents=True, exist_ok=True)
            for tid, th in sorted(seen_threads.items(), key=lambda kv: int(kv[0])):
                tname = th.get("name", tid)
                try:
                    tmsgs = fetch_all_messages(tid)
                except RuntimeError as e:
                    summary_rows.append(f"  - thread `{tname}`: ERROR ({e})")
                    continue
                fname = f"{slugify(tname)}-{tid}"
                (th_dir / f"{fname}.json").write_text(
                    json.dumps(tmsgs, ensure_ascii=False, indent=2), encoding="utf-8"
                )
                write_markdown(
                    th_dir / f"{fname}.md",
                    f"Thread: {tname} (#{cname})",
                    f"Thread ID {tid}",
                    tmsgs,
                )
                summary_rows.append(f"  - thread `{tname}`: {len(tmsgs)} messages")

    index_text = "# Discord Lore Export Summary\n\n" + "\n".join(summary_rows) + "\n"
    (out_dir / "index.md").write_text(index_text, encoding="utf-8")
    print(index_text)
    print(f"Saved to: {out_dir}")


if __name__ == "__main__":
    main()
