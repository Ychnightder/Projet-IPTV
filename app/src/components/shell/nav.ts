import type { Href } from 'expo-router';
import type { IconName } from '@/components/ui/Icon';

export interface NavItem {
  href: Href;
  path: string; // pour comparer avec usePathname()
  label: string;
  icon: IconName;
}

export const NAV = {
  home: { href: '/', path: '/', label: 'Accueil', icon: 'home' },
  favorites: { href: '/favoris', path: '/favoris', label: 'Favoris', icon: 'heart' },
  guide: { href: '/guide', path: '/guide', label: 'Guide TV', icon: 'calendar' },
  search: { href: '/recherche', path: '/recherche', label: 'Recherche', icon: 'search' },
  profile: { href: '/profil', path: '/profil', label: 'Profil', icon: 'user' },
} satisfies Record<string, NavItem>;

export const HOME_HREF = NAV.home.href;

export const initialOf = (name: string) => (name.trim()[0] ?? 'M').toUpperCase();
