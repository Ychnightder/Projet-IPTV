// Logo « onde » : onde sonore stylisée (barres) + mot-symbole. À remplacer par le fichier du logo si besoin.
import { View } from 'react-native';
import { colors } from '@/theme';
import { Txt } from './Txt';

const BARS = [0.35, 0.7, 1, 0.55, 0.85, 0.4, 0.65];

export function Logo({ size = 28 }: { size?: number }) {
  const barW = Math.max(2, Math.round(size / 12));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: barW, height: size }}>
        {BARS.map((h, i) => (
          <View key={i} style={{ width: barW, height: size * h * 0.9, borderRadius: barW, backgroundColor: colors.accent }} />
        ))}
      </View>
      <Txt size={size} weight="regular" style={{ lineHeight: size * 1.15 }}>
        onde
      </Txt>
    </View>
  );
}
