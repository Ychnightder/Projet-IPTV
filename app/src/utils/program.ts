// Calculs d'affichage autour des programmes, recalculés à l'instant T (les données EPG ont jusqu'à 5 min)
import type { Channel, Program } from '@/services/channel.types';

export const nowSec = () => Math.floor(Date.now() / 1000);

const pad = (n: number) => String(n).padStart(2, '0');

// "20:50" (pas d'Intl : rendu identique sur Hermes, navigateur et serveur)
export const formatTime = (sec: number) => {
  const d = new Date(sec * 1000);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatRange = (p: Program) => `${formatTime(p.start)} – ${formatTime(p.end)}`;

export const durationLabel = (p: Program) => {
  const min = Math.round((p.end - p.start) / 60);
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60 ? pad(min % 60) : ''}`.trim() : `${min} min`;
};

// 0 à 1
export const progressOf = (p: Program | null, now: number) => {
  if (!p || p.end <= p.start) return 0;
  return Math.min(1, Math.max(0, (now - p.start) / (p.end - p.start)));
};

// Programme en cours / suivant à l'instant `now` : si le programme chargé est terminé, le suivant prend sa place
export const liveOf = (ch: Channel, now: number): { current: Program | null; next: Program | null } => {
  if (ch.current && now >= ch.current.end) return { current: ch.next && now < ch.next.end ? ch.next : null, next: null };
  return { current: ch.current, next: ch.next };
};

// "07" / "3.1" : numéro tel qu'affiché sur la télécommande
export const channelNumber = (ch: Channel) =>
  ch.subNumber ? `${ch.number}.${ch.subNumber}` : String(ch.number).padStart(2, '0');

// Accueil : les déclinaisons régionales (France 3 Alsace, Bretagne… en 3.1 à 3.24) noieraient les listes ;
// elles restent accessibles par la recherche, le guide et le zapping.
export const isMainChannel = (ch: Channel) => ch.subNumber === 0;

export const greeting = () => {
  const h = new Date().getHours();
  return h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour';
};
