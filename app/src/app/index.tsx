// Écran de test : liste les chaînes et lit le flux sélectionné.
// Natif : API Freebox en direct + RTSP avec libVLC (valide react-native-vlc-media-player : New Architecture, UDP,
// H.264 entrelacé, HE-AAC). Web : backend Onde (/api/channels) + HLS MediaMTX avec hls.js.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import StreamPlayer from '@/components/StreamPlayer';
import { fetchChannels, UNREACHABLE_HINT } from '@/services/channels';
import { availableQualities, pickStream, QUALITY_ORDER, type Channel } from '@/services/channel.types';

export default function TestScreen() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Channel | null>(null);
  const [quality, setQuality] = useState('auto');
  const [logs, setLogs] = useState<{ id: number; text: string }[]>([]);
  const logId = useRef(0); // clé unique : deux messages identiques peuvent tomber dans la même seconde

  const log = useCallback((msg: string) => {
    const time = new Date().toLocaleTimeString('fr-FR');
    const id = logId.current++;
    setLogs(prev => [{ id, text: `${time}  ${msg}` }, ...prev].slice(0, 8));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await fetchChannels();
      setChannels(list);
      log(`${list.length} chaînes chargées`);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [log]);

  useEffect(() => {
    void load();
  }, [load]);

  const stream = selected ? pickStream(selected.streams, quality) : undefined;
  const qualities = selected ? availableQualities(selected.streams) : QUALITY_ORDER;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Onde — test lecture' }} />

      <View style={styles.player}>
        {stream ? (
          <StreamPlayer uri={stream.url} onLog={log} />
        ) : (
          <Text style={styles.placeholder}>Choisis une chaîne</Text>
        )}
      </View>

      <View style={styles.qualities}>
        {qualities.map(q => (
          <Pressable
            key={q}
            onPress={() => setQuality(q)}
            style={({ focused }) => [styles.chip, q === (stream?.quality ?? quality) && styles.chipActive, focused && styles.focused]}
          >
            <Text style={styles.chipText}>{q.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.logs}>
        {stream && <Text style={styles.url} numberOfLines={1}>{stream.url}</Text>}
        {logs.map(l => (
          <Text key={l.id} style={styles.logLine}>{l.text}</Text>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.center} />
      ) : loadError ? (
        <View style={styles.center}>
          <Text style={styles.error}>Chaînes indisponibles : {loadError}</Text>
          <Text style={styles.hint}>{UNREACHABLE_HINT}</Text>
          <Pressable onPress={load} style={({ focused }) => [styles.chip, focused && styles.focused]}>
            <Text style={styles.chipText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={channels}
          keyExtractor={c => c.uuid}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                setSelected(item);
                log(`Chaîne ${item.number}${item.subNumber ? `.${item.subNumber}` : ''} — ${item.name}`);
              }}
              style={({ focused }) => [
                styles.row,
                item.uuid === selected?.uuid && styles.rowActive,
                focused && styles.focused,
              ]}
            >
              <Text style={styles.rowText}>
                {item.number}
                {item.subNumber ? `.${item.subNumber}` : ''} · {item.name}
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0d12' },
  // maxHeight : sur un écran large (web, TV), un 16/9 pleine largeur dépasse la fenêtre et cache la liste.
  // La vidéo reste en « contain » : bandes noires sur les côtés.
  player: { aspectRatio: 16 / 9, maxHeight: '55%', backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  placeholder: { color: '#888' },
  qualities: { flexDirection: 'row', gap: 8, padding: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, backgroundColor: '#1c2130' },
  chipActive: { backgroundColor: '#2f6bff' },
  chipText: { color: '#fff', fontWeight: '600' },
  focused: { borderWidth: 2, borderColor: '#fff' },
  logs: { paddingHorizontal: 8, paddingBottom: 6 },
  url: { color: '#6b7280', fontSize: 11 },
  logLine: { color: '#9ca3af', fontSize: 12, fontFamily: 'monospace' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16 },
  error: { color: '#f87171', textAlign: 'center' },
  hint: { color: '#9ca3af', textAlign: 'center' },
  row: { paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#1f2433' },
  rowActive: { backgroundColor: '#16203a' },
  rowText: { color: '#e5e7eb' },
});
