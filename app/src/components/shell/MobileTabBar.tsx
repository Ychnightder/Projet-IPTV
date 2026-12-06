// Barre d'onglets mobile (maquette Mobile · Accueil)
import { View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { Focusable } from '../ui/Focusable';
import { Icon } from '../ui/Icon';
import { Txt } from '../ui/Txt';
import { NAV } from './nav';

export function MobileTabBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 10,
        paddingBottom: Math.max(insets.bottom, 10),
      }}
    >
      {[NAV.home, NAV.search, NAV.favorites, NAV.profile].map(item => {
        const active = pathname === item.path;
        const color = active ? colors.accent : colors.textSecondary;
        return (
          <Focusable
            key={item.path}
            onPress={() => router.navigate(item.href)}
            ring={false}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={{ flex: 1, alignItems: 'center', gap: 4 }}
          >
            <Icon name={item.icon} size={24} color={color} />
            <Txt size={11} weight={active ? 'semibold' : 'regular'} color={color}>
              {item.label}
            </Txt>
          </Focusable>
        );
      })}
    </View>
  );
}
