import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { colors as themeColors, spacing, fontSize, borderRadius } from '../constants/theme';

interface ComingSoonProps {
  title?: string;
  message?: string;
  backRoute?: string;
}

export function ComingSoon({
  title = 'Coming Soon',
  message = 'This feature is under development and will be available soon.',
  backRoute,
}: ComingSoonProps) {
  const { colors, isDark } = useTheme();
  const router = require('expo-router').router;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: isDark ? colors.gray[900] : colors.gray[50], paddingHorizontal: spacing[6] }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center', marginBottom: spacing[4] }}>
        <Ionicons name="hammer-outline" size={40} color={colors.primary[600]} />
      </View>
      <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: isDark ? colors.gray[100] : colors.gray[900], textAlign: 'center' }}>
        {title}
      </Text>
      <Text style={{ fontSize: fontSize.base, color: isDark ? colors.gray[400] : colors.gray[500], textAlign: 'center', marginTop: spacing[2], lineHeight: 22, maxWidth: 300 }}>
        {message}
      </Text>
      {backRoute && (
        <TouchableOpacity
          onPress={() => router.push(backRoute)}
          style={{ marginTop: spacing[6], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}
        >
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>Go Back</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
