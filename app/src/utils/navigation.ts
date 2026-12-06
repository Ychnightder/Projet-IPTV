import { router } from 'expo-router';
import type { Channel } from '@/services/channel.types';

// Ouvre le lecteur sur une chaîne. replace : zapping depuis le lecteur, sans empiler l'historique.
export const playChannel = (channel: Channel, replace = false) => {
  const href = { pathname: '/lecteur/[id]', params: { id: channel.uuid } } as const;
  if (replace) router.replace(href);
  else router.push(href);
};
