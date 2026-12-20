export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'Sentinel Black Candle',
  tagline: 'Roleplay Guild of Assassins',
  description:
    'Chronicles, code, members, and events of Sentinel Black Candle, the Hammerfell Sanctuary of the Dark Brotherhood.',
  discordInviteUrl: 'https://discord.gg/quyzhSC847',
  locale: 'en-US',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Lore', href: '/lore' },
  { label: 'Rules', href: '/reglas' },
  { label: 'Roster', href: '/roster' },
  { label: 'Events', href: '/eventos' },
  { label: 'How to Join', href: '/como-unirse' },
  { label: 'Gallery', href: '/galeria' },
];
