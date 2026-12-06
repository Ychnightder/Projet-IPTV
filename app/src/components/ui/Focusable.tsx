// Pressable commun : anneau bleu au focus (télécommande TV, clavier) et léger survol sur le web
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';

interface FocusableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  focusedStyle?: StyleProp<ViewStyle>;
  radius?: number;
  ring?: boolean; // false : le parent gère lui-même l'état focus (ex: carte dont seule l'image a l'anneau)
}

export function Focusable({ style, focusedStyle, radius = 12, ring = true, ...props }: FocusableProps) {
  return (
    <Pressable
      {...props}
      style={state => {
        const { pressed, focused } = state;
        const hovered = 'hovered' in state && (state as { hovered?: boolean }).hovered;
        return [
          { borderRadius: radius, borderWidth: ring ? 2 : 0, borderColor: 'transparent' },
          style,
          ring && focused && { borderColor: colors.focus },
          focused && focusedStyle,
          hovered && { opacity: 0.9 },
          pressed && { opacity: 0.75 },
        ];
      }}
    />
  );
}
