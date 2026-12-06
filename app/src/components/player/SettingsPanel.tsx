// Panneau « Qualité / Langues et sous-titres » du lecteur.
// Les pistes n'existent que sur natif (flux RTSP Freebox) : le HLS du backend n'a qu'une piste audio, sans sous-titres.
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import type { PlayerState } from '@/hooks/usePlayer';
import { QUALITY_LABELS } from '@/services/channel.types';
import { colors } from '@/theme';
import { Focusable } from '../ui/Focusable';
import { Icon } from '../ui/Icon';
import { Txt } from '../ui/Txt';

export function SettingsPanel({ player, onClose, scale = 1 }: { player: PlayerState; onClose: () => void; scale?: number }) {
  const s = (n: number) => Math.round(n * scale);
  const { tracks } = player;

  return (
    <PanelFrame title="Réglages de lecture" onClose={onClose} scale={scale}>
      <Section title="Qualité" scale={scale}>
        {player.qualities.map((q, i) => (
          <Option key={q} label={QUALITY_LABELS[q] ?? q.toUpperCase()} selected={q === player.quality} onPress={() => player.setQuality(q)} scale={scale} preferred={i === 0} />
        ))}
      </Section>
      {tracks.audio.length > 1 ? (
        <Section title="Langue audio" scale={scale}>
          {tracks.audio.map(t => (
            <Option key={t.id} label={t.name} selected={player.audioTrack === t.id} onPress={() => player.setAudioTrack(t.id)} scale={scale} />
          ))}
        </Section>
      ) : null}
      {tracks.text.length ? (
        <Section title="Sous-titres" scale={scale}>
          <Option label="Désactivés" selected={player.textTrack === undefined || player.textTrack === -1} onPress={() => player.setTextTrack(-1)} scale={scale} />
          {tracks.text
            .filter(t => t.id !== -1)
            .map(t => (
              <Option key={t.id} label={t.name} selected={player.textTrack === t.id} onPress={() => player.setTextTrack(t.id)} scale={scale} />
            ))}
        </Section>
      ) : null}
      {!tracks.audio.length && !tracks.text.length ? (
        <Txt size={s(12)} color={colors.textMuted} style={{ marginTop: s(8) }}>
          Langues et sous-titres : disponibles dans l'app mobile et TV (flux Freebox d'origine).
        </Txt>
      ) : null}
    </PanelFrame>
  );
}

export function PanelFrame({ title, onClose, scale = 1, children }: { title: string; onClose: () => void; scale?: number; children: ReactNode }) {
  const s = (n: number) => Math.round(n * scale);
  return (
    <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: s(340), backgroundColor: 'rgba(13,16,23,0.96)', borderLeftWidth: 1, borderLeftColor: colors.border, paddingTop: s(20) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: s(20), marginBottom: s(8) }}>
        <Txt size={s(17)} weight="semibold">
          {title}
        </Txt>
        <Focusable onPress={onClose} radius={s(20)} style={{ padding: s(6) }} accessibilityLabel="Fermer">
          <Icon name="close" size={s(18)} />
        </Focusable>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: s(14), paddingBottom: s(24) }}>{children}</ScrollView>
    </View>
  );
}

function Section({ title, scale, children }: { title: string; scale: number; children: ReactNode }) {
  const s = (n: number) => Math.round(n * scale);
  return (
    <View style={{ marginTop: s(14), gap: s(4) }}>
      <Txt size={s(11)} weight="semibold" color={colors.textMuted} uppercase tracking={1.2} style={{ paddingHorizontal: s(6), marginBottom: s(4) }}>
        {title}
      </Txt>
      {children}
    </View>
  );
}

function Option({ label, selected, onPress, scale, preferred }: { label: string; selected: boolean; onPress: () => void; scale: number; preferred?: boolean }) {
  const s = (n: number) => Math.round(n * scale);
  return (
    <Focusable
      onPress={onPress}
      hasTVPreferredFocus={preferred}
      radius={s(8)}
      accessibilityState={{ selected }}
      style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: s(10), paddingVertical: s(10) }, selected && { backgroundColor: colors.accentSoft }]}
    >
      <Txt size={s(14)} color={selected ? colors.text : colors.textSecondary}>
        {label}
      </Txt>
      {selected ? <Icon name="check" size={s(16)} color={colors.accent} /> : null}
    </Focusable>
  );
}
