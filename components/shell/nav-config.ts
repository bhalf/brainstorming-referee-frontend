export type UserRole = 'admin' | 'user';

export type NavIconKey = 'home' | 'video' | 'briefcase' | 'users' | 'user-check' | 'chart' | 'settings' | 'book' | 'file-check';

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconKey;
  disabled?: boolean;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const ADMIN_NAV: NavGroup[] = [
  {
    title: 'Operate',
    items: [
      { label: 'Sessions', href: '/sessions', icon: 'video' },
    ],
  },
  {
    title: 'Kunden',
    items: [
      { label: 'Kunden', href: '/customers', icon: 'briefcase' },
    ],
  },
  {
    title: 'Partner',
    items: [
      { label: 'Partner', href: '/partners', icon: 'users' },
    ],
  },
  {
    title: 'Organisationen',
    items: [
      { label: 'Organisationen', href: '/organisations', icon: 'home' },
    ],
  },
  {
    title: 'Benutzer',
    items: [
      { label: 'Benutzer', href: '/users', icon: 'users' },
    ],
  },
  {
    title: 'Kontakte',
    items: [
      { label: 'Kontakte', href: '/contacts', icon: 'user-check' },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Interview-Analyse', href: '/interview-analysis', icon: 'chart' },
      { label: 'Einstellungen', href: '/settings', icon: 'settings' },
    ],
  },
];

export const USER_NAV: NavGroup[] = [
  {
    title: 'Mein Bereich',
    items: [
      { label: 'Sessions', href: '/sessions', icon: 'video' },
    ],
  },
  {
    title: 'Module',
    items: [
      { label: 'Academy', href: '/academy', icon: 'book', disabled: true, badge: 'Bald' },
      { label: 'Checkup', href: '/checkup', icon: 'file-check', disabled: true, badge: 'Bald' },
      { label: 'Mandate', href: '/mandate', icon: 'briefcase', disabled: true, badge: 'Bald' },
    ],
  },
];

export function getNavGroups(role: UserRole): NavGroup[] {
  return role === 'admin' ? ADMIN_NAV : USER_NAV;
}
