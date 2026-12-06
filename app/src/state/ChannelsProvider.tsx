// État partagé de l'app : chaînes (rechargées toutes les 5 min pour l'EPG), favoris et profil persistés, horloge.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchChannels } from '@/services/channels';
import type { Channel } from '@/services/channel.types';
import { nowSec } from '@/utils/program';

const FAVORITES_KEY = 'onde.favorites';
const PROFILE_KEY = 'onde.profileName';
const REFRESH_MS = 5 * 60 * 1000; // même rythme que le worker EPG du backend
const TICK_MS = 30 * 1000; // barres de progression et horloge

interface ChannelsState {
  channels: Channel[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  byUuid: (uuid: string) => Channel | undefined;
  favorites: string[]; // UUID, dans l'ordre d'ajout
  isFavorite: (uuid: string) => boolean;
  toggleFavorite: (uuid: string) => void;
  profileName: string;
  setProfileName: (name: string) => void;
  now: number; // secondes, rafraîchi toutes les 30 s
}

const ChannelsContext = createContext<ChannelsState | null>(null);

export function ChannelsProvider({ children }: { children: ReactNode }) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [profileName, setProfileNameState] = useState('');
  const [now, setNow] = useState(nowSec);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setChannels(await fetchChannels());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    const refresh = setInterval(() => void reload(), REFRESH_MS);
    const tick = setInterval(() => setNow(nowSec()), TICK_MS);
    return () => {
      clearInterval(refresh);
      clearInterval(tick);
    };
  }, [reload]);

  useEffect(() => {
    void (async () => {
      const [fav, name] = await Promise.all([AsyncStorage.getItem(FAVORITES_KEY), AsyncStorage.getItem(PROFILE_KEY)]);
      if (fav) setFavorites(JSON.parse(fav) as string[]);
      if (name) setProfileNameState(name);
    })();
  }, []);

  const toggleFavorite = useCallback((uuid: string) => {
    setFavorites(prev => {
      const next = prev.includes(uuid) ? prev.filter(u => u !== uuid) : [...prev, uuid];
      void AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setProfileName = useCallback((name: string) => {
    setProfileNameState(name);
    void AsyncStorage.setItem(PROFILE_KEY, name);
  }, []);

  const value = useMemo<ChannelsState>(() => {
    const index = new Map(channels.map(c => [c.uuid, c]));
    return {
      channels,
      loading,
      error,
      reload,
      byUuid: uuid => index.get(uuid),
      favorites,
      isFavorite: uuid => favorites.includes(uuid),
      toggleFavorite,
      profileName,
      setProfileName,
      now,
    };
  }, [channels, loading, error, reload, favorites, toggleFavorite, profileName, setProfileName, now]);

  return <ChannelsContext.Provider value={value}>{children}</ChannelsContext.Provider>;
}

export const useChannels = () => {
  const ctx = useContext(ChannelsContext);
  if (!ctx) throw new Error('useChannels doit être utilisé dans <ChannelsProvider>');
  return ctx;
};

// Chaînes favorites (dans l'ordre d'ajout) ; à défaut, une sélection TNT pour ne pas laisser la rangée vide
export const useFavoriteChannels = () => {
  const { channels, favorites, byUuid } = useChannels();
  return useMemo(() => {
    const favs = favorites.map(byUuid).filter((c): c is Channel => !!c);
    if (favs.length) return { list: favs, isSuggestion: false };
    const suggestions = channels.filter(c => c.number <= 27 && !c.subNumber && c.current).slice(0, 8);
    return { list: suggestions, isSuggestion: true };
  }, [channels, favorites, byUuid]);
};
