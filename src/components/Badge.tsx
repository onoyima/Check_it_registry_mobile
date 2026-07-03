import { View, Text, ViewStyle } from 'react-native';
import { colors, themeColors, borderRadius, fontSize } from '../constants/theme';

interface BadgeProps {
  label?: string;
  color?: string;
  size?: 'sm' | 'md';
  style?: ViewStyle;
  variant?: 'success' | 'error' | 'warning' | 'info';
  children?: string;
}

const variantColors: Record<string, string> = {
  success: themeColors.green,
  error: themeColors.red,
  warning: themeColors.yellow,
  info: themeColors.blue,
};

export function Badge({ label, color, size = 'sm', style, variant, children }: BadgeProps) {
  const displayText = label || children || '';
  const badgeColor = color || (variant ? variantColors[variant] || colors.gray[500] : colors.gray[500]);
  const isSmall = size === 'sm';
  return (
    <View
      style={[{
        backgroundColor: badgeColor + '20',
        paddingHorizontal: isSmall ? 8 : 12,
        paddingVertical: isSmall ? 3 : 6,
        borderRadius: borderRadius.full,
        alignSelf: 'flex-start',
      }, style]}
    >
      <Text style={{ color: badgeColor, fontSize: isSmall ? fontSize.xs : fontSize.sm, fontWeight: '600', textTransform: 'capitalize' }}>
        {displayText}
      </Text>
    </View>
  );
}
