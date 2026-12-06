// Trois mises en page tirées des maquettes : TV (télécommande), web large (barre latérale), mobile (barre d'onglets).
// Le web étroit (téléphone, fenêtre réduite) prend la mise en page mobile.
import { Platform, useWindowDimensions } from 'react-native';

export type LayoutKind = 'tv' | 'web' | 'mobile';

export const WEB_MIN_WIDTH = 1024;

export function useLayoutKind(): LayoutKind {
  const { width } = useWindowDimensions();
  if (Platform.isTV) return 'tv';
  if (Platform.OS === 'web' && width >= WEB_MIN_WIDTH) return 'web';
  return 'mobile';
}

// Maquettes TV en 1920x1080 : convertit une cote de la maquette en unités d'écran
export function useTvScale() {
  const { width } = useWindowDimensions();
  const k = width / 1920;
  return (px: number) => Math.round(px * k);
}
