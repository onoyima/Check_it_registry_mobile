import { View, Text, TextInput, TextInputProps, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius, fontSize } from '../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  icon?: keyof typeof Ionicons.glyphMap;
}

export function Input({ label, error, containerStyle, style, icon, ...props }: InputProps) {
  return (
    <View style={{ marginBottom: 16, ...containerStyle }}>
      {label && (
        <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[700], marginBottom: 6 }}>
          {label}
        </Text>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: error ? colors.red[500] : colors.gray[300], borderRadius: borderRadius.md, backgroundColor: colors.white }}>
        {icon && <Ionicons name={icon} size={20} color={colors.gray[400]} style={{ marginLeft: 14 }} />}
        <TextInput
          style={{
            flex: 1,
            padding: 14,
            fontSize: fontSize.lg,
            color: colors.gray[900],
            ...(style as any),
          }}
          placeholderTextColor={colors.gray[400]}
          {...props}
        />
      </View>
      {error && (
        <Text style={{ color: colors.red[500], fontSize: fontSize.sm, marginTop: 4 }}>{error}</Text>
      )}
    </View>
  );
}
