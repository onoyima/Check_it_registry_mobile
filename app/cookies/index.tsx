import { ScrollView, Text } from 'react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { fontSize, spacing } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

const sections = [
  {
    title: '1. What Are Cookies',
    content: 'Cookies are small text files stored on your device when you visit our platform. They help us recognize your device, remember your preferences, and improve your experience.',
  },
  {
    title: '2. Essential Cookies',
    content: 'These are necessary for the platform to function: session_token (authentication), csrf_token (security), auth_token (login state), cart_session (shopping cart), device_fingerprint (fraud prevention). These cannot be disabled.',
  },
  {
    title: '3. Functional Cookies',
    content: 'These remember your preferences: theme_preference (dark/light mode), language (interface language), sidebar_state (UI layout), notification_settings (alert preferences).',
  },
  {
    title: '4. Analytics Cookies',
    content: 'These help us understand usage: _ga (Google Analytics), _gid (Google Analytics ID), analytics_session (usage patterns). These collect anonymous data about how you use the platform.',
  },
  {
    title: '5. Device Fingerprinting',
    content: 'We collect device fingerprint data (canvas, WebGL, plugins, fonts) for fraud prevention and device identification. This data is used to verify device identity during checks and prevent fraudulent activity.',
  },
  {
    title: '6. Third-Party Cookies',
    content: 'Our payment processor (Paystack) may set cookies during transactions. Google Analytics collects usage data. Resend may set cookies for email tracking. These third parties have their own cookie policies.',
  },
  {
    title: '7. Managing Your Cookie Preferences',
    content: 'You can manage cookies through your browser settings. Disabling essential cookies may prevent the platform from functioning correctly. You can clear cookies at any time through your browser.',
  },
  {
    title: '8. Do Not Track (DNT)',
    content: 'We respect Do Not Track signals from your browser. When DNT is enabled, we limit analytics and tracking cookies. Essential cookies remain active for security and functionality.',
  },
  {
    title: '9. Changes to This Cookie Policy',
    content: 'We may update this policy from time to time. Material changes will be communicated through the platform. Continued use after changes constitutes acceptance of the updated policy.',
  },
  {
    title: '10. Contact Us',
    content: 'For questions about our cookie practices, contact us at privacy@proveownership.com.',
  },
];

export default function CookiePolicyScreen() {
  const { colors } = useTheme();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Cookie Policy" subtitle="Effective: January 1, 2025" />
      <Card style={{ margin: spacing.lg, marginBottom: spacing.xl }}>
        {sections.map((s, i) => (
          <Card key={i} style={{ marginBottom: spacing.md }}>
            <Text style={{
              fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900],
              padding: spacing.lg, paddingBottom: spacing.sm,
            }}>
              {s.title}
            </Text>
            <Text style={{
              fontSize: fontSize.sm, color: colors.gray[600],
              lineHeight: 22, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg,
            }}>
              {s.content}
            </Text>
          </Card>
        ))}
      </Card>
    </ScrollView>
  );
}
