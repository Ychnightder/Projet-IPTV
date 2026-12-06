import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fonts, type FontWeight } from '@/theme';

interface TxtProps extends TextProps {
  size?: number;
  weight?: FontWeight;
  color?: string;
  uppercase?: boolean;
  tracking?: number; // letterSpacing
  align?: TextStyle['textAlign'];
}

// Texte de l'app : Inter, couleur claire par défaut
export function Txt({ size = 14, weight = 'regular', color = colors.text, uppercase, tracking, align, style, ...props }: TxtProps) {
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: size,
          lineHeight: Math.round(size * 1.3),
          color,
          ...(uppercase ? { textTransform: 'uppercase' } : {}),
          ...(tracking !== undefined ? { letterSpacing: tracking } : {}),
          ...(align ? { textAlign: align } : {}),
        },
        style,
      ]}
    />
  );
}
