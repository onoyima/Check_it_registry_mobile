import { View, Text, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { fontSize, spacing } from '../constants/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  dark?: boolean;
}

export function ScreenHeader({ title, subtitle, showBack = true, onBack, rightAction, dark }: ScreenHeaderProps) {
  const { colors, isDark } = useTheme();
  const bgColor = dark ? colors.primary[800] : colors.primary[600];
  const handleBack = onBack || (() => router.back());

  return (
    <View style={{ padding: spacing['2xl'], paddingTop: 60, backgroundColor: bgColor }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          {showBack && (
            <TouchableOpacity onPress={handleBack} style={{ marginRight: 12, padding: 4 }}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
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
