export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'La Hoja Velada',
  tagline: 'Hermandad de Roleplay de Asesinos',
  description:
    'Crónicas, código, miembros y eventos de La Hoja Velada, gremio de roleplay de asesinos.',
  discordInviteUrl: 'https://discord.gg/tu-invitacion-aqui',
  locale: 'es_ES',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Lore', href: '/lore' },
  { label: 'Reglas', href: '/reglas' },
  { label: 'Roster', href: '/roster' },
  { label: 'Eventos', href: '/eventos' },
  { label: 'Cómo unirse', href: '/como-unirse' },
  { label: 'Galería', href: '/galeria' },
];
