import { useState } from 'react';
import { View, Text, ScrollView, Alert, TextInput } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function BulkDeviceRegistrationScreen() {
  const { colors, isDark } = useTheme();
  const [csvData, setCsvData] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!csvData.trim()) { Alert.alert('Error', 'Paste device data (brand,model,imei per line)'); return; }

    const lines = csvData.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    const devices = lines.map((line) => {
      const parts = line.split(',').map((p) => p.trim());
      return { brand: parts[0], model: parts[1], imei: parts[2] || undefined, serial_number: parts[3] || undefined };
    });

    if (devices.length === 0) { Alert.alert('Error', 'No valid data found'); return; }

    setLoading(true);
    try {
      const res = await api.post<{ count: number }>('/device-management/bulk-register', { devices });
      Alert.alert('Success', `${res.count || devices.length} device(s) registered`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Bulk registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Bulk Upload" subtitle="Register multiple devices at once" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[700], marginBottom: 8 }}>Format</Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginBottom: 12 }}>
              One device per line: brand,model,imei,serial_number
            </Text>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: colors.gray[300],
                borderRadius: 10,
                padding: 14,
                fontSize: 14,
                backgroundColor: colors.white,
                minHeight: 200,
                textAlignVertical: 'top',
                fontFamily: 'monospace',
                color: colors.gray[800],
              }}
              placeholder={`Samsung,Galaxy S24,IMEI12345,SERIAL001\niPhone,16 Pro Max,IMEI67890,SERIAL002`}
              placeholderTextColor={colors.gray[400]}
              value={csvData}
              onChangeText={setCsvData}
              multiline
            />
          </View>
        </Card>

        <Button title="Register All Devices" onPress={handleUpload} loading={loading} style={{ marginTop: 16 }} icon="📋" />
      </View>
    </ScrollView>
  );
}
