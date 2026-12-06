// Modèle commun aux plateformes : natif (RTSP direct depuis la Freebox) et web (HLS via le backend)
export interface Stream {
  quality: string; // natif : "auto" | "hd" | "sd" | "ld" ; web : "auto" (720p) | "hd"
  url: string; // RTSP sur natif, HLS (.m3u8) sur web
}

export interface Program {
  title: string;
  subtitle?: string;
  description?: string;
  category: string; // ex: "Documentaire", "Sport" (vide si inconnu)
  start: number; // timestamp UNIX (secondes)
  end: number;
  imageUrl: string; // vignette EPG Freebox (168x130 au mieux), vide si absente
}

export interface Channel {
  uuid: string; // ex: "uuid-webtv-201"
  number: number;
  subNumber: number;
  name: string;
  logoUrl: string;
  streams: Stream[];
  current: Program | null; // programme en cours au moment du chargement
  next: Program | null;
}

export const QUALITY_ORDER = ['auto', 'hd', 'sd', 'ld'];

const rank = (q: string) => (QUALITY_ORDER.includes(q) ? QUALITY_ORDER.indexOf(q) : QUALITY_ORDER.length);

// Qualités disponibles pour une chaîne, dans l'ordre d'affichage
export const availableQualities = (streams: Stream[]): string[] =>
  [...new Set(streams.map(s => s.quality))].sort((a, b) => rank(a) - rank(b));

export const pickStream = (streams: Stream[], quality?: string): Stream | undefined => {
  if (quality) {
    const exact = streams.find(s => s.quality === quality);
    if (exact) return exact;
  }
  return [...streams].sort((a, b) => rank(a.quality) - rank(b.quality))[0];
};

export const QUALITY_LABELS: Record<string, string> = { auto: 'Auto', hd: 'HD', sd: 'SD', ld: 'Bas débit' };
