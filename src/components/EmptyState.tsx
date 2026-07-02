import { View, Text } from 'react-native';
import { colors, fontSize } from '../constants/theme';

interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 32 }}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>{icon}</Text>
      <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[700], textAlign: 'center' }}>
        {title}
      </Text>
      {description && (
        <Text style={{ fontSize: fontSize.base, color: colors.gray[400], marginTop: 6, textAlign: 'center' }}>
          {description}
        </Text>
      )}
    </View>
  );
}
