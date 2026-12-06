// Accueil : une mise en page par plateforme (maquettes design/* · Accueil)
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useChannelsStatusView } from '@/components/StatusView';
import { useLayoutKind } from '@/hooks/useLayoutKind';
import { MobileHome } from '@/screens/home/MobileHome';
import { TvHome } from '@/screens/home/TvHome';
import { WebHome } from '@/screens/home/WebHome';

export default function HomeScreen() {
  const layout = useLayoutKind();
  const status = useChannelsStatusView();
  // Web : la catégorie vient de l'URL (?categorie=sport, liens de la barre latérale) ; mobile : état local
  const { categorie } = useLocalSearchParams<{ categorie?: string }>();
  const [localCategory, setLocalCategory] = useState<string | undefined>();

  if (status) return status;
  if (layout === 'tv') return <TvHome />;
  if (layout === 'web') {
    return <WebHome category={categorie} onCategoryChange={id => router.setParams({ categorie: id })} />;
  }
  return <MobileHome category={localCategory} onCategoryChange={setLocalCategory} />;
}
