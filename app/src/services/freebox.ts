// Accès direct à l'API Freebox depuis l'app (réseau local uniquement, sans backend)
import type { Channel, Program, Stream } from './channel.types';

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

// Programme brut de l'EPG Freebox (mêmes champs que backend/src/services/epg.service.ts)
interface FreeboxProgram {
  title: string;
  sub_title?: string;
  desc?: string;
  category_name?: string;
  date: number; // début, timestamp UNIX (secondes)
  duration: number; // secondes
  picture?: string;
  picture_big?: string;
}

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

const toProgram = (p: FreeboxProgram): Program => {
  const picture = p.picture_big || p.picture;
  return {
    title: p.title,
    ...(p.sub_title ? { subtitle: p.sub_title } : {}),
    ...(p.desc ? { description: p.desc } : {}),
    category: p.category_name ?? '',
    start: p.date,
    end: p.date + p.duration,
    imageUrl: picture ? `${FREEBOX_BASE_URL}${picture}` : '',
  };
};

// EPG du créneau actuel et du suivant : chaque appel couvre TOUTES les chaînes.
// Jamais une requête par chaîne : la Freebox renvoie HTTP 429 au-delà de ~80 requêtes rapprochées.
const fetchEpg = async (): Promise<Map<string, FreeboxProgram[]>> => {
  const now = Math.floor(Date.now() / 1000);
  const slots = await Promise.all(
    [now, now + 3600].map(ts =>
      getJson<Record<string, Record<string, FreeboxProgram>>>(`/api/latest/tv/epg/by_time/${ts}/`, 15000),
    ),
  );
  const merged = new Map<string, Map<number, FreeboxProgram>>();
  for (const slot of slots) {
    for (const [uuid, programs] of Object.entries(slot)) {
      const byDate = merged.get(uuid) ?? new Map<number, FreeboxProgram>();
      for (const p of Object.values(programs)) byDate.set(p.date, p); // dédoublonnage par heure de début
      merged.set(uuid, byDate);
    }
  }
  return new Map([...merged].map(([uuid, byDate]) => [uuid, [...byDate.values()].sort((a, b) => a.date - b.date)]));
};

const currentAndNext = (programs: FreeboxProgram[] | undefined) => {
  const now = Math.floor(Date.now() / 1000);
  const i = programs?.findIndex(p => p.date <= now && now < p.date + p.duration) ?? -1;
  if (!programs || i === -1) return { current: null, next: null };
  const next = programs[i + 1];
  return { current: toProgram(programs[i]!), next: next ? toProgram(next) : null };
};

// Même logique que backend/src/services/freebox.service.ts : le bouquet donne UUID, numéros et flux,
// /tv/channels/ donne les noms et logos indexés par UUID. Requêtes groupées, pas une par chaîne.
export const fetchChannels = async (): Promise<Channel[]> => {
  const [bouquet, channelsByUuid, epg] = await Promise.all([
    getJson<BouquetEntry[]>('/api/latest/tv/bouquets/freeboxtv/channels/'),
    getJson<Record<string, { name?: string; logo_url?: string }>>('/api/latest/tv/channels/'),
    // L'EPG est un bonus : sans lui, les chaînes restent lisibles
    fetchEpg().catch(() => new Map<string, FreeboxProgram[]>()),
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
      ...currentAndNext(epg.get(entry.uuid)),
    });
  }
  channels.sort((a, b) => a.number - b.number || a.subNumber - b.subNumber);

  // Certaines chaînes sont listées à plusieurs numéros avec le même UUID (ex: TLC en 55 et 531) :
  // on garde le plus petit numéro, l'UUID sert de clé unique dans les listes
  const seen = new Set<string>();
  return channels.filter(ch => !seen.has(ch.uuid) && seen.add(ch.uuid));
};
