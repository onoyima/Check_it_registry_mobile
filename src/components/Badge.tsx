import { View, Text, ViewStyle } from 'react-native';
import { colors, borderRadius, fontSize } from '../constants/theme';

interface BadgeProps {
  label: string;
  color?: string;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export function Badge({ label, color = colors.gray[500], size = 'sm', style }: BadgeProps) {
  const isSmall = size === 'sm';
  return (
    <View
      style={[{
        backgroundColor: color + '20',
        paddingHorizontal: isSmall ? 8 : 12,
        paddingVertical: isSmall ? 3 : 6,
        borderRadius: borderRadius.full,
        alignSelf: 'flex-start',
      }, style]}
    >
      <Text style={{ color, fontSize: isSmall ? fontSize.xs : fontSize.sm, fontWeight: '600', textTransform: 'capitalize' }}>
        {label}
      </Text>
    </View>
  );
}
