import { View, type ViewStyle } from 'react-native';
import { colors } from '@/theme';

// Barre bleue d'avancement du programme (value entre 0 et 1)
export function ProgressBar({ value, height = 3, style }: { value: number; height?: number; style?: ViewStyle }) {
  return (
    <View style={[{ height, borderRadius: height, backgroundColor: colors.track, overflow: 'hidden' }, style]}>
      <View style={{ width: `${Math.round(value * 100)}%`, height: '100%', backgroundColor: colors.accent }} />
    </View>
  );
}
