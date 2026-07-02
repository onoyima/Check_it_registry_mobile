import { View, Text, TextInput, TextInputProps, ViewStyle } from 'react-native';
import { colors, borderRadius, fontSize } from '../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export function Input({ label, error, containerStyle, style, ...props }: InputProps) {
  return (
    <View style={{ marginBottom: 16, ...containerStyle }}>
      {label && (
        <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[700], marginBottom: 6 }}>
          {label}
        </Text>
      )}
      <TextInput
        style={{
          borderWidth: 1,
          borderColor: error ? colors.red[500] : colors.gray[300],
          borderRadius: borderRadius.md,
          padding: 14,
          fontSize: fontSize.lg,
          backgroundColor: colors.white,
          color: colors.gray[900],
          ...(style as any),
        }}
        placeholderTextColor={colors.gray[400]}
        {...props}
      />
      {error && (
        <Text style={{ color: colors.red[500], fontSize: fontSize.sm, marginTop: 4 }}>{error}</Text>
      )}
    </View>
  );
}
