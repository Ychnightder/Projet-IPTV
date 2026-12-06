// Filtres « Toutes / Actualités / Divertissement / Sport / Enfants… »
import { ScrollView } from 'react-native';
import { CATEGORIES } from '@/services/categories';
import { colors } from '@/theme';
import { Focusable } from './ui/Focusable';
import { Txt } from './ui/Txt';

interface CategoryChipsProps {
  value: string | undefined; // id de catégorie, undefined = toutes
  onChange: (id: string | undefined) => void;
  allLabel?: string;
  size?: number;
}

export function CategoryChips({ value, onChange, allLabel = 'Toutes', size = 13 }: CategoryChipsProps) {
  const items = [{ id: undefined as string | undefined, label: allLabel }, ...CATEGORIES];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: size * 0.6 }}>
      {items.map(item => {
        const active = item.id === value;
        return (
          <Focusable
            key={item.id ?? 'all'}
            onPress={() => onChange(item.id)}
            radius={size * 2}
            accessibilityState={{ selected: active }}
            style={{
              paddingHorizontal: size * 1.1,
              paddingVertical: size * 0.6,
              backgroundColor: active ? colors.text : colors.surfaceAlt,
            }}
          >
            <Txt size={size} weight="medium" color={active ? colors.bg : colors.textSecondary}>
              {item.label}
            </Txt>
          </Focusable>
        );
      })}
    </ScrollView>
  );
}
