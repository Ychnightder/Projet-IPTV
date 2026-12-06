// Réglette de volume : un appui ou un glissé sur la piste fixe le niveau
import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { colors } from '@/theme';

export function VolumeSlider({ value, onChange, width = 96 }: { value: number; onChange: (v: number) => void; width?: number }) {
  const [trackWidth, setTrackWidth] = useState(width);
  const set = (e: GestureResponderEvent) => onChange(Math.min(1, Math.max(0, e.nativeEvent.locationX / trackWidth)));
  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel="Volume"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={set}
      onResponderMove={set}
      style={{ width, height: 24, justifyContent: 'center' }}
    >
      <View pointerEvents="none" style={{ height: 3, borderRadius: 2, backgroundColor: colors.track }}>
        <View style={{ width: `${Math.round(value * 100)}%`, height: '100%', borderRadius: 2, backgroundColor: colors.text }} />
      </View>
    </View>
  );
}
