import { ScrollView, Text } from 'react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { fontSize, spacing } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function PrivacyPolicyScreen() {
  const { colors, isDark } = useTheme();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Privacy Policy" />
      <Card style={{ margin: 16 }}>
        <Text style={{ fontSize: fontSize.md, color: colors.gray[700], lineHeight: 24, padding: spacing.lg }}>
          Your privacy is important to us. This policy outlines how we collect, use, and protect your personal information.
          {'\n\n'}
          Data collected includes device information (IMEI, serial numbers), account details, and location data for fraud detection.
          {'\n\n'}
          We do not share your data with third parties except as required by law enforcement agencies during investigations.
          {'\n\n'}
          You can request deletion of your account and associated data at any time by contacting support.
        </Text>
      </Card>
    </ScrollView>
  );
}
