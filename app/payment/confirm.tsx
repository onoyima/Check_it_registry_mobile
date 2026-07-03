import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function PaymentConfirmationScreen() {
  const { colors, isDark } = useTheme();
  const { amount, reference, listingId } = useLocalSearchParams<{ amount: string; reference: string; listingId: string }>();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await api.post('/payments/confirm', { reference, listing_id: listingId });
      Alert.alert('Payment Successful', 'Your payment has been processed.', [
        { text: 'OK', onPress: () => router.replace('/payment/transactions') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Payment confirmation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Confirm Payment" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginBottom: 16 }}>Payment Details</Text>
            <CardRow label="Amount" value={`₦${Number(amount || 0).toLocaleString()}`} valueColor={colors.primary[600]} />
            <CardRow label="Reference" value={reference || 'N/A'} />
          </View>
        </Card>

        <Button title="Confirm Payment" onPress={handleConfirm} loading={loading} style={{ marginTop: 20 }} icon="✅" />
        <Button title="Cancel" onPress={() => router.back()} variant="ghost" style={{ marginTop: 8 }} />
      </View>
    </ScrollView>
  );
}
