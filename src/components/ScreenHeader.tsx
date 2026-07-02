import { View, Text, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { colors, fontSize, spacing } from '../constants/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, showBack = true, rightAction }: ScreenHeaderProps) {
  return (
    <View style={{ padding: spacing['2xl'], paddingTop: 60, backgroundColor: colors.primary[600] }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          {showBack && (
            <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12, padding: 4 }}>
              <Text style={{ color: colors.white, fontSize: 18 }}>←</Text>
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize['3xl'], fontWeight: '700', color: colors.white }} numberOfLines={1}>
              {title}
            </Text>
            {subtitle && (
              <Text style={{ fontSize: fontSize.base, color: colors.primary[200], marginTop: 2 }}>{subtitle}</Text>
            )}
          </View>
        </View>
        {rightAction}
      </View>
    </View>
  );
}
