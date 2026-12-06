// Navigation TV (maquette TV · Accueil) : logo, onglets, recherche, profil, heure
import { View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useClock } from '@/hooks/useClock';
import { useTvScale } from '@/hooks/useLayoutKind';
import { colors } from '@/theme';
import { Focusable } from '../ui/Focusable';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';
import { Txt } from '../ui/Txt';
import { NAV } from './nav';

export function TvTopNav() {
  const px = useTvScale();
  const pathname = usePathname();
  const clock = useClock();

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, flexDirection: 'row', alignItems: 'center', paddingHorizontal: px(80), paddingTop: px(40), gap: px(48) }}>
      <Logo size={px(34)} />
      <View style={{ flexDirection: 'row', gap: px(12), marginLeft: px(24) }}>
        {[NAV.home, NAV.favorites, NAV.guide].map(item => {
          const active = pathname === item.path;
          return (
            <Focusable
              key={item.path}
              onPress={() => router.navigate(item.href)}
              radius={px(10)}
              style={{ paddingHorizontal: px(16), paddingVertical: px(8), alignItems: 'center' }}
              focusedStyle={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
            >
              <Txt size={px(22)} weight={active ? 'semibold' : 'regular'} color={active ? colors.text : colors.textSecondary}>
                {item.label}
              </Txt>
              <View style={{ marginTop: px(6), width: px(34), height: px(3), borderRadius: px(2), backgroundColor: active ? colors.accent : 'transparent' }} />
            </Focusable>
          );
        })}
      </View>
      <View style={{ flex: 1 }} />
      <Focusable onPress={() => router.navigate(NAV.search.href)} radius={px(24)} style={{ padding: px(8) }} accessibilityLabel="Recherche">
        <Icon name="search" size={px(28)} />
      </Focusable>
      <Focusable onPress={() => router.navigate(NAV.profile.href)} radius={px(10)} style={{ flexDirection: 'row', alignItems: 'center', gap: px(10), padding: px(8) }}>
        <Icon name="user" size={px(24)} color={colors.textSecondary} />
        <Txt size={px(22)} color={colors.textSecondary}>
          Profil
        </Txt>
      </Focusable>
      <Txt size={px(24)} weight="medium">
        {clock}
      </Txt>
    </View>
  );
}
