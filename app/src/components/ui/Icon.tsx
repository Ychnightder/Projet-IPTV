// Icônes de la maquette (SVG Lucide de design/icons, copiés dans assets/icons), recolorées via tintColor.
// Celles qui n'ont pas encore de SVG gardent un glyphe Unicode provisoire (FALLBACK_GLYPHS) :
// pour en ajouter une, déposer le SVG dans assets/icons et déplacer son nom de FALLBACK_GLYPHS vers SVG_ICONS.
import { Text } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/theme';

const SVG_ICONS = {
  home: require('../../../assets/icons/house.svg'),
  search: require('../../../assets/icons/search.svg'),
  heart: require('../../../assets/icons/heart.svg'),
  user: require('../../../assets/icons/user-round.svg'),
  play: require('../../../assets/icons/play.svg'),
  pause: require('../../../assets/icons/pause.svg'),
  prev: require('../../../assets/icons/skip-back.svg'),
  next: require('../../../assets/icons/skip-forward.svg'),
  back: require('../../../assets/icons/chevron-left.svg'),
  arrowLeft: require('../../../assets/icons/arrow-left.svg'),
  chevronRight: require('../../../assets/icons/chevron-right.svg'),
  chevronDown: require('../../../assets/icons/chevron-down.svg'),
  volume: require('../../../assets/icons/volume-2.svg'),
  fullscreen: require('../../../assets/icons/maximize.svg'),
  exitFullscreen: require('../../../assets/icons/minimize.svg'),
  subtitles: require('../../../assets/icons/captions.svg'),
  settings: require('../../../assets/icons/settings-2.svg'),
  list: require('../../../assets/icons/list-video.svg'),
  calendar: require('../../../assets/icons/calendar-days.svg'),
  router: require('../../../assets/icons/router.svg'),
  tv: require('../../../assets/icons/monitor-play.svg'),
} as const;

// Provisoires : pas encore de SVG fourni
const FALLBACK_GLYPHS = {
  heartFilled: '♥',
  volumeOff: '🔇',
  arrowRight: '→',
  check: '✓',
  close: '✕',
  cast: '▭',
} as const;

export type IconName = keyof typeof SVG_ICONS | keyof typeof FALLBACK_GLYPHS;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 20, color = colors.text }: IconProps) {
  if (name in SVG_ICONS) {
    return (
      <Image
        source={SVG_ICONS[name as keyof typeof SVG_ICONS]}
        tintColor={color}
        contentFit="contain"
        accessible={false}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <Text
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ fontSize: size * 0.9, lineHeight: size, width: size, height: size, textAlign: 'center', color }}
    >
      {FALLBACK_GLYPHS[name as keyof typeof FALLBACK_GLYPHS]}
    </Text>
  );
}
