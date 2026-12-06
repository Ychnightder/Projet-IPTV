// Barre latérale web (maquettes Web · Accueil / Web · Lecteur)
import { View } from 'react-native';
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { CATEGORIES } from '@/services/categories';
import { useChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { Focusable } from '../ui/Focusable';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';
import { Txt } from '../ui/Txt';
import { NAV, initialOf, type NavItem } from './nav';

export const SIDEBAR_WIDTH = 216;

export function Sidebar() {
  const pathname = usePathname();
  const { categorie } = useGlobalSearchParams<{ categorie?: string }>();
  const { profileName } = useChannels();

  const mainItem = (item: NavItem) => {
    const active = pathname === item.path && !(item.path === '/' && categorie);
    return (
      <Focusable
        key={item.path}
        onPress={() => router.navigate(item.href)}
        radius={10}
        accessibilityState={{ selected: active }}
        style={[
          { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 11 },
          active && { backgroundColor: colors.accentSoft },
        ]}
      >
        <Icon name={item.icon} size={20} color={active ? colors.accent : colors.textSecondary} />
        <Txt size={14} weight={active ? 'semibold' : 'regular'} color={active ? colors.text : colors.textSecondary}>
          {item.label}
        </Txt>
      </Focusable>
    );
  };

  return (
    <View style={{ width: SIDEBAR_WIDTH, backgroundColor: colors.sidebar, borderRightWidth: 1, borderRightColor: colors.border, paddingHorizontal: 20, paddingTop: 32, paddingBottom: 24 }}>
      <View style={{ paddingHorizontal: 12, marginBottom: 36 }}>
        <Logo size={28} />
      </View>
      <View style={{ gap: 6 }}>{[NAV.home, NAV.favorites, NAV.guide].map(mainItem)}</View>

      <Txt size={10.5} weight="semibold" color={colors.textMuted} uppercase tracking={1.5} style={{ marginTop: 40, marginBottom: 10, paddingHorizontal: 12 }}>
        Explorer
      </Txt>
      {CATEGORIES.map(c => {
        const active = pathname === '/' && categorie === c.id;
        return (
          <Focusable
            key={c.id}
            onPress={() => router.navigate({ pathname: '/', params: { categorie: c.id } })}
            radius={8}
            style={{ paddingHorizontal: 12, paddingVertical: 9 }}
          >
            <Txt size={14} color={active ? colors.text : colors.textSecondary} weight={active ? 'semibold' : 'regular'}>
              {c.label}
            </Txt>
          </Focusable>
        );
      })}

      <View style={{ flex: 1 }} />
      <ConnectionStatus />
      <View style={{ marginTop: 12, backgroundColor: colors.surface, borderRadius: 12, padding: 12, gap: 8 }}>
        <Focusable onPress={() => router.navigate(NAV.profile.href)} radius={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={12} weight="semibold">
              {initialOf(profileName)}
            </Txt>
          </View>
          <Txt size={14} weight="medium" style={{ flex: 1 }} numberOfLines={1}>
            {profileName || 'Mon profil'}
          </Txt>
          <Icon name="chevronDown" size={16} color={colors.textSecondary} />
        </Focusable>
        <Focusable onPress={() => router.navigate(NAV.profile.href)} radius={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="list" size={14} color={colors.textMuted} />
          <Txt size={12} color={colors.textMuted}>
            Source et réglages
          </Txt>
        </Focusable>
      </View>
    </View>
  );
}

// « Freebox · Réseau local » : vert si les chaînes sont chargées, rouge en cas d'échec
export function ConnectionStatus({ size = 11 }: { size?: number }) {
  const { error, channels } = useChannels();
  const ok = channels.length > 0 && !error;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.6 }} accessibilityLabel={ok ? 'Freebox connectée' : 'Freebox injoignable'}>
      <Icon name="router" size={size * 1.4} color={colors.textMuted} />
      <View style={{ width: size * 0.55, height: size * 0.55, borderRadius: size, backgroundColor: ok ? '#3CCB7F' : colors.danger }} />
      <Txt size={size} color={colors.textMuted}>
        {ok ? 'Freebox · Réseau local' : 'Freebox injoignable'}
      </Txt>
    </View>
  );
}
