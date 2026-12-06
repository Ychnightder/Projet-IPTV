// Grille de cartes adaptée à la plateforme (mobile : liste ; web : 2-3 colonnes ; TV : 4 colonnes)
import { useState } from 'react';
import { View } from 'react-native';
import type { Channel } from '@/services/channel.types';
import { useLayoutKind, useTvScale } from '@/hooks/useLayoutKind';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { ChannelCard } from './ChannelCard';
import { ChannelListItem } from './ChannelListItem';

export function ChannelGrid({ channels }: { channels: Channel[] }) {
  const layout = useLayoutKind();
  const px = useTvScale();
  const [width, setWidth] = useState(0);

  if (layout === 'mobile') {
    return (
      <View>
        {channels.map((ch, i) => (
          <View key={ch.uuid} style={i ? { borderTopWidth: 1, borderTopColor: colors.border } : undefined}>
            <ChannelListItem channel={ch} variant="row" onPress={() => playChannel(ch)} />
          </View>
        ))}
      </View>
    );
  }

  const gap = layout === 'tv' ? px(24) : 20;
  const columns = layout === 'tv' ? 4 : width >= 1000 ? 3 : 2;
  const cardWidth = width ? Math.floor((width - gap * (columns - 1)) / columns) : 0;

  return (
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: gap * 1.4 }}>
      {cardWidth
        ? channels.map((ch, i) => (
            <ChannelCard
              key={ch.uuid}
              channel={ch}
              width={cardWidth}
              imageHeight={Math.round(cardWidth * (layout === 'tv' ? 0.42 : 0.38))}
              scale={layout === 'tv' ? px(160) / 100 : 1}
              hasTVPreferredFocus={layout === 'tv' && i === 0}
              onPress={() => playChannel(ch)}
            />
          ))
        : null}
    </View>
  );
}
