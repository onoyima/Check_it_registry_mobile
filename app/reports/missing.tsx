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

export default function ReportMissingScreen() {
  const { colors, isDark } = useTheme();
  const [imei, setImei] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!imei.trim() && !serialNumber.trim()) {
      Alert.alert('Error', 'Enter IMEI or serial number');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Describe the incident');
      return;
    }

    setLoading(true);
    try {
      await api.post('/report-management', {
        type: 'loss',
        description: description.trim(),
        device_identifier: { imei: imei.trim() || undefined, serial_number: serialNumber.trim() || undefined },
      });
      Alert.alert('Report Submitted', 'Your missing device report has been filed.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Report Missing Device" subtitle="Report a device as lost or missing" />
        <View style={{ padding: 16 }}>
          <Input label="IMEI (if known)" placeholder="15-digit IMEI" value={imei} onChangeText={setImei} keyboardType="number-pad" />
          <Input label="Serial Number (if known)" placeholder="Device serial number" value={serialNumber} onChangeText={setSerialNumber} />
          <Input label="Description" placeholder="When and where did you last see it?" value={description} onChangeText={setDescription} multiline style={{ minHeight: 100, textAlignVertical: 'top' as any }} />
          <Button title="Submit Report" onPress={handleSubmit} loading={loading} icon="📢" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
