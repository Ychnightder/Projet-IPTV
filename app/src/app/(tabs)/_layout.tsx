// Onglets principaux. La barre change selon la plateforme : latérale (web), en haut (TV), en bas (mobile).
import { Tabs } from 'expo-router/js-tabs';
import { MobileTabBar } from '@/components/shell/MobileTabBar';
import { Sidebar } from '@/components/shell/Sidebar';
import { TvTopNav } from '@/components/shell/TvTopNav';
import { useLayoutKind } from '@/hooks/useLayoutKind';
import { colors } from '@/theme';

export default function TabsLayout() {
  const layout = useLayoutKind();
  return (
    <Tabs
      // Retour (Android, télécommande) : revient à l'onglet précédent avant de quitter l'app
      backBehavior="history"
      tabBar={() => (layout === 'web' ? <Sidebar /> : layout === 'tv' ? <TvTopNav /> : <MobileTabBar />)}
      screenOptions={{
        headerShown: false,
        tabBarPosition: layout === 'web' ? 'left' : layout === 'tv' ? 'top' : 'bottom',
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="favoris" options={{ title: 'Favoris' }} />
      <Tabs.Screen name="guide" options={{ title: 'Guide TV' }} />
      <Tabs.Screen name="recherche" options={{ title: 'Recherche' }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
