// Palette et typographie tirées des maquettes (design/*.png)
export const colors = {
  bg: '#0A0C12',
  sidebar: '#0D1017',
  surface: '#131722',
  surfaceAlt: '#1A1F2B',
  border: '#232937',
  text: '#F2F4F8',
  textSecondary: '#B4BAC7',
  textMuted: '#7C8496',
  accent: '#3B7BF6',
  accentSoft: '#1C2C52',
  badgeBg: '#1B2745',
  focus: '#3B7BF6',
  track: 'rgba(255,255,255,0.18)',
  danger: '#F26B6B',
};

// Inter : chargée dans src/app/_layout.tsx. Sur natif, fontWeight ne choisit pas le fichier : une famille par graisse.
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type FontWeight = keyof typeof fonts;
