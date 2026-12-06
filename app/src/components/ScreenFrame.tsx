// Cadre des écrans secondaires (Favoris, Recherche, Guide, Profil) : marges et titre selon la plateforme
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLayoutKind, useTvScale } from '@/hooks/useLayoutKind';
import { colors } from '@/theme';
import { Txt } from './ui/Txt';

interface ScreenFrameProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  scroll?: boolean; // false : l'enfant gère son défilement (FlatList)
}

export function ScreenFrame({ title, subtitle, children, scroll = true }: ScreenFrameProps) {
  const layout = useLayoutKind();
  const px = useTvScale();
  const insets = useSafeAreaInsets();

  const pad = layout === 'tv' ? { paddingHorizontal: px(80), paddingTop: px(150), paddingBottom: px(60) } : layout === 'web' ? { padding: 40, paddingTop: 32 } : { paddingHorizontal: 20, paddingTop: insets.top + 16, paddingBottom: 24 };
  const titleSize = layout === 'tv' ? px(44) : layout === 'web' ? 26 : 26;

  const header = (
    <View style={{ marginBottom: layout === 'tv' ? px(28) : 20, gap: 6 }}>
      <Txt size={titleSize} weight="semibold">
        {title}
      </Txt>
      {subtitle ? (
        <Txt size={layout === 'tv' ? px(20) : 13} color={colors.textSecondary}>
          {subtitle}
        </Txt>
      ) : null}
    </View>
  );

  if (!scroll) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.bg }, pad, { paddingBottom: 0 }]}>
        {header}
        {children}
      </View>
    );
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={[pad, layout === 'web' && { maxWidth: 1480 }]} keyboardShouldPersistTaps="handled">
      {header}
      {children}
    </ScrollView>
  );
}
