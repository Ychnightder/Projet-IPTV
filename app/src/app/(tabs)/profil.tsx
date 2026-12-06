// Profil et réglages : prénom (salutation de l'accueil), source des chaînes, état de la connexion
import { TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import { ScreenFrame } from '@/components/ScreenFrame';
import { ConnectionStatus } from '@/components/shell/Sidebar';
import { Focusable } from '@/components/ui/Focusable';
import { Txt } from '@/components/ui/Txt';
import { useLayoutKind, useTvScale } from '@/hooks/useLayoutKind';
import { SOURCE_LABEL } from '@/services/channels';
import { useChannels } from '@/state/ChannelsProvider';
import { colors, fonts } from '@/theme';

export default function ProfileScreen() {
  const { profileName, setProfileName, channels, favorites, error, reload, loading } = useChannels();
  const layout = useLayoutKind();
  const px = useTvScale();
  const k = layout === 'tv' ? px(150) / 100 : 1;
  const s = (n: number) => Math.round(n * k);

  return (
    <ScreenFrame title="Profil">
      <View style={{ gap: s(16), maxWidth: layout === 'mobile' ? undefined : s(640) }}>
        <Card title="Prénom" k={k}>
          <TextInput
            value={profileName}
            onChangeText={setProfileName}
            placeholder="Affiché dans la salutation de l'accueil"
            placeholderTextColor={colors.textMuted}
            style={{ color: colors.text, fontFamily: fonts.regular, fontSize: s(15), paddingVertical: s(10), paddingHorizontal: s(12), backgroundColor: colors.surfaceAlt, borderRadius: s(8) }}
          />
        </Card>

        <Card title="Source des chaînes" k={k}>
          <ConnectionStatus size={s(12)} />
          <Line label="Source" value={SOURCE_LABEL} k={k} />
          <Line label="Chaînes disponibles" value={String(channels.length)} k={k} />
          <Line label="Favoris" value={String(favorites.length)} k={k} />
          {error ? (
            <Txt size={s(12)} color={colors.danger}>
              {error}
            </Txt>
          ) : null}
          <Focusable
            onPress={() => void reload()}
            radius={s(8)}
            style={{ alignSelf: 'flex-start', marginTop: s(6), paddingHorizontal: s(16), paddingVertical: s(9), backgroundColor: colors.surfaceAlt }}
          >
            <Txt size={s(13)} weight="semibold">
              {loading ? 'Chargement…' : 'Recharger les chaînes et le guide'}
            </Txt>
          </Focusable>
        </Card>

        <Card title="À propos" k={k}>
          <Txt size={s(12.5)} color={colors.textSecondary}>
            Onde lit les chaînes multiposte de votre Freebox sur le réseau local. Les chaînes que la Freebox ne diffuse pas en multiposte
            (groupes TF1 et M6) n'apparaissent pas.
          </Txt>
        </Card>
      </View>
    </ScreenFrame>
  );
}

function Card({ title, k, children }: { title: string; k: number; children: ReactNode }) {
  const s = (n: number) => Math.round(n * k);
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: s(14), padding: s(18), gap: s(10) }}>
      <Txt size={s(11)} weight="semibold" color={colors.textMuted} uppercase tracking={1.2}>
        {title}
      </Txt>
      {children}
    </View>
  );
}

function Line({ label, value, k }: { label: string; value: string; k: number }) {
  const s = (n: number) => Math.round(n * k);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Txt size={s(13.5)} color={colors.textSecondary}>
        {label}
      </Txt>
      <Txt size={s(13.5)}>{value}</Txt>
    </View>
  );
}
