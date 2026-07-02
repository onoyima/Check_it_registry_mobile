import { TouchableOpacity, Text, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { colors, borderRadius } from '../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const variantStyles: Record<string, { bg: string; text: string; border?: string }> = {
    primary: { bg: colors.primary[600], text: colors.white },
    secondary: { bg: colors.gray[200], text: colors.gray[800] },
    danger: { bg: colors.red[500], text: colors.white },
    outline: { bg: 'transparent', text: colors.primary[600], border: colors.primary[600] },
    ghost: { bg: 'transparent', text: colors.primary[600] },
  };

  const v = variantStyles[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={{
        backgroundColor: v.bg,
        padding: 16,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        opacity: disabled || loading ? 0.6 : 1,
        borderWidth: v.border ? 1 : 0,
        borderColor: v.border || 'transparent',
        ...style,
      }}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <>
          {icon && <Text style={{ fontSize: 18, marginRight: 8 }}>{icon}</Text>}
          <Text style={{ color: v.text, fontSize: 16, fontWeight: '600', ...textStyle }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
