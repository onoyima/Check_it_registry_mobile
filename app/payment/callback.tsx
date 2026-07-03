import { View, Text, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../src/api/client';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { Button } from '../../src/components/Button';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function PaymentCallbackScreen() {
  const { colors, isDark } = useTheme();
  const { reference, status } = useLocalSearchParams<{ reference: string; status: string }>();
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    if (reference) processCallback();
    else setProcessing(false);
  }, [reference]);

  const processCallback = async () => {
    try {
      await api.post('/payments/callback', { reference, status });
    } catch (err) {
      console.error('Payment callback error:', err);
    } finally {
      setProcessing(false);
    }
  };

  if (processing) return <LoadingScreen message="Processing payment..." />;

  const success = status === 'success' || status === 'completed';

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white, padding: 24 }}>
      <Text style={{ fontSize: 64, marginBottom: 16 }}>{success ? '✅' : '❌'}</Text>
      <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.gray[800] }}>
        {success ? 'Payment Successful' : 'Payment Failed'}
      </Text>
      <Text style={{ fontSize: fontSize.md, color: colors.gray[500], textAlign: 'center', marginTop: 8, marginBottom: 32 }}>
        Reference: {reference || 'N/A'}
      </Text>
      <Button
        title={success ? 'View Transactions' : 'Try Again'}
        onPress={() => success ? router.replace('/payment/transactions') : router.back()}
      />
    </View>
  );
}
