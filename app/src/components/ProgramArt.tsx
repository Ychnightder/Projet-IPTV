// Visuel d'un programme : vignette EPG en fond + dégradé pour la lisibilité du texte.
// Les vignettes Freebox font au plus 168x130 : en grand format (bandeaux), on les floute pour masquer l'agrandissement.
// Sans vignette : dégradé sombre avec le logo de la chaîne en filigrane.
import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Channel, Program } from '@/services/channel.types';
import { colors } from '@/theme';

interface ProgramArtProps {
  channel: Channel;
  program: Program | null;
  style?: ViewStyle;
  blur?: number; // flou de la vignette (0 = net)
  shade?: 'card' | 'hero-left' | 'hero-bottom' | 'full';
  children?: ReactNode;
}

const SHADES: Record<NonNullable<ProgramArtProps['shade']>, { colors: [string, string, ...string[]]; start: { x: number; y: number }; end: { x: number; y: number } }> = {
  card: { colors: ['rgba(10,12,18,0.55)', 'rgba(10,12,18,0.05)', 'rgba(10,12,18,0.6)'], start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
  'hero-left': { colors: ['rgba(10,12,18,0.95)', 'rgba(10,12,18,0.55)', 'rgba(10,12,18,0.1)'], start: { x: 0, y: 0 }, end: { x: 1, y: 0 } },
  'hero-bottom': { colors: ['rgba(10,12,18,0.35)', 'rgba(10,12,18,0.15)', colors.bg], start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
  full: { colors: ['rgba(10,12,18,0.75)', 'rgba(10,12,18,0.75)'], start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
};

export function ProgramArt({ channel, program, style, blur = 0, shade = 'card', children }: ProgramArtProps) {
  const g = SHADES[shade];
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: colors.surfaceAlt }, style]}>
      {program?.imageUrl ? (
        <Image source={program.imageUrl} contentFit="cover" blurRadius={blur} transition={200} style={StyleSheet.absoluteFill} />
      ) : (
        <>
          <LinearGradient colors={['#1B2440', '#121725']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          {channel.logoUrl ? (
            <Image
              source={channel.logoUrl}
              contentFit="contain"
              style={[StyleSheet.absoluteFill, { opacity: 0.12, margin: '18%' }]}
            />
          ) : null}
        </>
      )}
      <LinearGradient colors={g.colors} start={g.start} end={g.end} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}
