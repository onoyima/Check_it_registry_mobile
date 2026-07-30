import { useState } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

const paymentTypes = ['card', 'bank_transfer', 'paystack', 'stripe'];

export default function PaymentAddMethodScreen() {
  const { colors, isDark } = useTheme();
  const [type, setType] = useState('card');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!accountName.trim()) { Alert.alert('Error', 'Enter account name'); return; }
    if (!accountNumber.trim()) { Alert.alert('Error', 'Enter account number'); return; }

    setLoading(true);
    try {
      await api.post('/api/payments/methods', { type, account_name: accountName, account_number: accountNumber, bank_name: bankName });
      Alert.alert('Success', 'Payment method added', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to add payment method');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Add Payment Method" />
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[700], marginBottom: 8 }}>Payment Type</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {paymentTypes.map((pt) => (
              <Card
                key={pt}
                onPress={() => setType(pt)}
                style={{
                  borderColor: type === pt ? colors.primary[500] : colors.gray[200],
                  borderWidth: type === pt ? 2 : 1,
                }}
              >
                <View style={{ padding: 12 }}>
                  <Text style={{ color: type === pt ? colors.primary[600] : colors.gray[600], fontWeight: '600', textTransform: 'capitalize' }}>
                    {pt.replace('_', ' ')}
                  </Text>
                </View>
              </Card>
            ))}
          </View>

          <Input label="Account Name" placeholder="Name on account" value={accountName} onChangeText={setAccountName} />
          <Input label="Account Number" placeholder="Enter account number" value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" />
          <Input label="Bank Name (optional)" placeholder="e.g. GTBank, Access Bank" value={bankName} onChangeText={setBankName} />

          <Button title="Add Payment Method" onPress={handleSubmit} loading={loading} icon="💳" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
