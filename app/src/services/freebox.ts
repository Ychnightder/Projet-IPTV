// Accès direct à l'API Freebox depuis l'app (réseau local uniquement, sans backend)
import type { Channel, Stream } from './channel.types';

export const FREEBOX_BASE_URL = 'http://mafreebox.freebox.fr';

interface FreeboxStream {
  quality: string; // "auto" | "hd" | "sd" | "ld"
  rtsp: string;
}

interface FreeboxResponse<T> {
  success: boolean;
  result?: T;
}

type BouquetEntry = {
  uuid: string;
  number: number;
  sub_number?: number;
  available?: boolean;
  streams?: FreeboxStream[];
};

const getJson = async <T,>(path: string, timeoutMs = 8000): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${FREEBOX_BASE_URL}${path}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} sur ${path}`);
    const body = (await res.json()) as FreeboxResponse<T>;
    if (!body.success || body.result === undefined) throw new Error(`Réponse Freebox invalide sur ${path}`);
    return body.result;
  } finally {
    clearTimeout(timer);
  }
};

// Même logique que backend/src/services/freebox.service.ts : le bouquet donne UUID, numéros et flux,
// /tv/channels/ donne les noms et logos indexés par UUID. Deux requêtes groupées, pas une par chaîne.
export const fetchChannels = async (): Promise<Channel[]> => {
  const [bouquet, channelsByUuid] = await Promise.all([
    getJson<BouquetEntry[]>('/api/latest/tv/bouquets/freeboxtv/channels/'),
    getJson<Record<string, { name?: string; logo_url?: string }>>('/api/latest/tv/channels/'),
  ]);

  const channels: Channel[] = [];
  for (const entry of bouquet) {
    if (!entry.available || !entry.streams?.length) continue;
    const info = channelsByUuid[entry.uuid];
    if (!info?.name) continue;
    channels.push({
      uuid: entry.uuid,
      number: entry.number,
      subNumber: entry.sub_number ?? 0,
      name: info.name,
      logoUrl: info.logo_url ? `${FREEBOX_BASE_URL}${info.logo_url}` : '',
      streams: entry.streams.map((s): Stream => ({ quality: s.quality, url: s.rtsp })),
    });
  }
  channels.sort((a, b) => a.number - b.number || a.subNumber - b.subNumber);

  // Certaines chaînes sont listées à plusieurs numéros avec le même UUID (ex: TLC en 55 et 531) :
  // on garde le plus petit numéro, l'UUID sert de clé unique dans les listes
  const seen = new Set<string>();
  return channels.filter(ch => !seen.has(ch.uuid) && seen.add(ch.uuid));
};
