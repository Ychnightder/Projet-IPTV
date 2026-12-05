// Source des chaînes sur le web : le backend Onde (/api/channels).
// Le navigateur ne peut ni lire le RTSP ni appeler l'API Freebox (CORS) : le backend fournit les liens HLS (MediaMTX).
import type { Channel, Stream } from './channel.types';

// Par défaut : même machine que la page, sur le port du backend (EXPO_PUBLIC_API_PORT, 3001 comme le backend).
// Backend sur une autre machine : EXPO_PUBLIC_API_URL (ex: http://192.168.1.20:3000).
const API_PORT = process.env.EXPO_PUBLIC_API_PORT ?? '3001';
const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ??
  `http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:${API_PORT}`;

interface ApiChannel {
  id: string;
  number: number;
  subNumber?: number;
  name: string;
  logoUrl: string;
  streams: { hls?: string; hlsHd?: string; rtsp: string };
}

interface ApiResponse {
  success: boolean;
  channels?: ApiChannel[];
  error?: string;
}

export const fetchChannels = async (): Promise<Channel[]> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_URL}/api/channels`, { signal: controller.signal });
    const body = (await res.json()) as ApiResponse;
    if (!res.ok || !body.success || !body.channels) throw new Error(body.error ?? `HTTP ${res.status} sur ${API_URL}/api/channels`);

    return body.channels.flatMap(ch => {
      const streams: Stream[] = [];
      if (ch.streams.hls) streams.push({ quality: 'auto', url: ch.streams.hls });
      if (ch.streams.hlsHd) streams.push({ quality: 'hd', url: ch.streams.hlsHd });
      if (!streams.length) return [];
      return [{ uuid: ch.id, number: ch.number, subNumber: ch.subNumber ?? 0, name: ch.name, logoUrl: ch.logoUrl, streams }];
    });
  } finally {
    clearTimeout(timer);
  }
};

export const UNREACHABLE_HINT = `Le backend Onde doit tourner (${API_URL}) sur le réseau local de la Freebox.`;
