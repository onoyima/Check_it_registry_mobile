import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../constants/theme';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: iconName, title, message, description, actionLabel, onAction }: EmptyStateProps) {
  const displayMessage = message || description;
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1, paddingHorizontal: 32, paddingVertical: spacing[12] }}>
      {iconName && (
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center', marginBottom: spacing[4] }}>
          <Ionicons name={iconName as any} size={28} color={colors.gray[400]} />
        </View>
      )}
      <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[700], textAlign: 'center' }}>
        {title}
      </Text>
      {displayMessage && (
        <Text style={{ fontSize: fontSize.base, color: colors.gray[400], marginTop: spacing[2], textAlign: 'center', lineHeight: 22 }}>
          {displayMessage}
        </Text>
      )}
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          style={{ marginTop: spacing[6], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}
        >
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
