import { View } from 'react-native';
import { colors } from '@/theme';
import { Txt } from './Txt';

// Pastille « • EN DIRECT »
export function LiveBadge({ size = 11, label = 'En direct' }: { size?: number; label?: string }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: size * 0.5,
        backgroundColor: colors.badgeBg,
        borderRadius: size * 0.6,
        paddingHorizontal: size * 0.9,
        paddingVertical: size * 0.45,
        alignSelf: 'flex-start',
      }}
    >
      <View style={{ width: size * 0.45, height: size * 0.45, borderRadius: size, backgroundColor: colors.accent }} />
      <Txt size={size} weight="bold" uppercase tracking={size * 0.08}>
        {label}
      </Txt>
    </View>
  );
}
