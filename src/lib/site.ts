export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'Sentinel Black Candle',
  tagline: 'Roleplay Guild of Assassins',
  description:
    'Chronicles, code, members, and events of Sentinel Black Candle, a roleplay guild of assassins.',
  discordInviteUrl: 'https://discord.gg/your-invite-here',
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
