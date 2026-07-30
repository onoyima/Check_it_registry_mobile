import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function PayoutSettingsScreen() {
  const { colors, isDark } = useTheme();
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!accountNumber.trim() || !accountName.trim()) {
      Alert.alert('Error', 'Fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/business/payout-settings', { bank_name: bankName, account_number: accountNumber, account_name: accountName });
      Alert.alert('Saved', 'Payout settings updated');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Payout Settings" subtitle="Where earnings are sent" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <Input label="Bank Name" placeholder="e.g. GTBank" value={bankName} onChangeText={setBankName} />
            <Input label="Account Number" placeholder="Enter account number" value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" />
            <Input label="Account Name" placeholder="Name on account" value={accountName} onChangeText={setAccountName} />
            <Button title="Save Payout Settings" onPress={handleSave} loading={loading} />
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(PayoutSettingsScreen, ['business']);
