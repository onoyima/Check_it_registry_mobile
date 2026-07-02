import { View, TouchableOpacity, Text, ViewStyle, StyleProp } from 'react-native';
import { colors, borderRadius, spacing } from '../constants/theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}

export function Card({ children, onPress, style, padded = true }: CardProps) {
  const content = (
    <View
      style={[
        {
          backgroundColor: colors.white,
          borderRadius: borderRadius.lg,
          borderWidth: 1,
          borderColor: colors.gray[200],
          padding: padded ? spacing.lg : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return <TouchableOpacity activeOpacity={0.7} onPress={onPress}>{content}</TouchableOpacity>;
  }

  return content;
}

export function CardRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.gray[100],
      }}
    >
      <Text style={{ fontSize: 14, color: colors.gray[500] }}>{label}</Text>
      <Text
        style={{
          fontSize: 14,
          fontWeight: '500',
          color: valueColor || colors.gray[900],
          textTransform: 'capitalize',
          maxWidth: '60%',
          textAlign: 'right',
        }}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}
