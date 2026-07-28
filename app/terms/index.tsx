import { ScrollView, Text } from 'react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { fontSize, spacing } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

const sections = [
  {
    title: '1. Acceptance of Terms',
    content: 'By accessing or using the Prove Ownership platform ("Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.',
  },
  {
    title: '2. Description of Service',
    content: 'Prove Ownership provides a smart device registry and recovery platform that enables users to register devices, verify ownership, report stolen or lost devices, and facilitate device recovery through a network of users, businesses, and law enforcement agencies.',
  },
  {
    title: '3. Important Disclaimers',
    content: 'Prove Ownership is NOT a recovery service. We do not guarantee device recovery. We provide a registry and reporting platform. All recovery efforts are undertaken at the user\'s own risk. We are not liable for any loss, damage, or theft of devices.',
  },
  {
    title: '4. User Accounts & Registration',
    content: 'You must provide accurate, complete information during registration. You are responsible for maintaining the confidentiality of your account credentials. You must notify us immediately of any unauthorized use of your account.',
  },
  {
    title: '5. Device Registration & Ownership',
    content: 'Device registration does not constitute legal ownership proof. You must be the legitimate owner or authorized user of any device you register. False registration of devices you do not own is prohibited and may result in account termination and legal action.',
  },
  {
    title: '6. Reporting Stolen/Lost Devices',
    content: 'Reports must be truthful and filed in good faith. Filing false reports is prohibited and may constitute a criminal offense. We may share report information with law enforcement agencies as required.',
  },
  {
    title: '7. Device Check Service',
    content: 'The device check service allows users to verify the status of devices by IMEI or serial number. Check results are based on data in our registry and may not reflect real-time status changes.',
  },
  {
    title: '8. Payments, Fees, and Escrow',
    content: 'Certain services require payment of fees as displayed at the time of transaction. Escrow services are provided for marketplace transactions. Fee structures may change with notice. All payments are processed through our authorized payment processors.',
  },
  {
    title: '9. Marketplace Terms',
    content: 'The marketplace facilitates transactions between buyers and sellers. We are not a party to marketplace transactions. Buyers and sellers are solely responsible for fulfilling their obligations. Escrow protection applies only to eligible transactions.',
  },
  {
    title: '10. KYC & Identity Verification',
    content: 'Identity verification (NIN, CAC) is performed through authorized third-party services. We store verification status but not your raw verification documents. Verification does not guarantee trustworthiness of other users.',
  },
  {
    title: '11. User Conduct & Prohibited Activities',
    content: 'You may not: use the Service for illegal purposes; attempt to gain unauthorized access to any part of the Service; interfere with or disrupt the Service; use automated systems to access the Service; impersonate another user; or transmit harmful code.',
  },
  {
    title: '12. Intellectual Property',
    content: 'All content, trademarks, and software associated with the Service are the property of Prove Ownership or its licensors. You may not reproduce, distribute, or create derivative works without our express written permission.',
  },
  {
    title: '13. Privacy & Data Protection',
    content: 'Your use of the Service is also governed by our Privacy Policy. By using the Service, you consent to the collection and use of your data as described in the Privacy Policy.',
  },
  {
    title: '14. Indemnification',
    content: 'You agree to indemnify and hold harmless Prove Ownership, its officers, directors, employees, and agents from any claims, losses, or damages arising from your use of the Service or violation of these Terms.',
  },
  {
    title: '15. Dispute Resolution',
    content: 'Any disputes arising from these Terms shall be resolved through negotiation first, then mediation, and if necessary, through binding arbitration in accordance with applicable laws.',
  },
  {
    title: '16. Modifications & Termination',
    content: 'We reserve the right to modify these Terms at any time. Continued use after changes constitutes acceptance. We may terminate your account at our discretion for violation of these Terms.',
  },
  {
    title: '17. Contact Information',
    content: 'For questions about these Terms, contact us at legal@proveownership.com or through our support channels.',
  },
];

export default function TermsOfServiceScreen() {
  const { colors } = useTheme();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Terms of Service" subtitle="Effective: January 1, 2025" />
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
