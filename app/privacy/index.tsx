import { ScrollView, Text } from 'react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { colors, fontSize } from '../../src/constants/theme';

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Privacy Policy" />
      <Card style={{ margin: 16 }}>
        <Card style={{ padding: 16 }}>
          <Text style={{ fontSize: fontSize.md, color: colors.gray[700], lineHeight: 24 }}>
            Your privacy is important to us. This policy outlines how we collect, use, and protect your personal information.
            {'\n\n'}
            Data collected includes device information (IMEI, serial numbers), account details, and location data for fraud detection.
            {'\n\n'}
            We do not share your data with third parties except as required by law enforcement agencies during investigations.
            {'\n\n'}
            You can request deletion of your account and associated data at any time by contacting support.
          </Text>
        </Card>
      </Card>
    </ScrollView>
  );
}
