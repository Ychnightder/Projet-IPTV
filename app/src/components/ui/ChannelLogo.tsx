// Logo de chaîne servi par la Freebox ; à défaut, le nom en toutes lettres
import { useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import type { Channel } from '@/services/channel.types';
import { colors } from '@/theme';
import { Txt } from './Txt';

interface ChannelLogoProps {
  channel: Channel;
  width: number;
  height: number;
  tile?: boolean; // fond sombre arrondi (listes)
  style?: ViewStyle;
}

export function ChannelLogo({ channel, width, height, tile, style }: ChannelLogoProps) {
  const [failed, setFailed] = useState(false);
  const pad = tile ? Math.round(height * 0.18) : 0;
  return (
    <View
      style={[
        { width, height, alignItems: tile ? 'center' : 'flex-start', justifyContent: 'center', padding: pad },
        tile && { backgroundColor: colors.surfaceAlt, borderRadius: Math.round(height * 0.14) },
        style,
      ]}
    >
      {channel.logoUrl && !failed ? (
        <Image
          source={channel.logoUrl}
          contentFit="contain"
          contentPosition={tile ? 'center' : 'left'}
          style={{ width: width - pad * 2, height: height - pad * 2 }}
          onError={() => setFailed(true)}
          accessibilityLabel={channel.name}
        />
      ) : (
        <Txt size={Math.round(height * 0.28)} weight="bold" numberOfLines={1}>
          {channel.name}
        </Txt>
      )}
    </View>
  );
}
