import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { colors, fontSize } from '../../src/constants/theme';
import { Device } from '../../src/types';

export default function DeviceTransferScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'select' | 'otp' | 'done'>('select');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await api.get<{ devices: Device[] }>('/device-management/my-devices');
      setDevices(res.devices || []);
    } catch {
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInitiate = async () => {
    if (!selectedDeviceId) { Alert.alert('Error', 'Select a device'); return; }
    if (!recipientEmail.trim()) { Alert.alert('Error', 'Enter recipient email'); return; }

    setSubmitting(true);
    try {
      await api.post('/device-transfer/initiate', { device_id: selectedDeviceId, recipient_email: recipientEmail.trim() });
      setStep('otp');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to initiate transfer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) { Alert.alert('Error', 'Enter the OTP'); return; }

    setSubmitting(true);
    try {
      await api.post('/device-transfer/verify', { device_id: selectedDeviceId, otp: otp.trim() });
      setStep('done');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'OTP verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Transfer Device" subtitle="Transfer ownership to another user" />

        <View style={{ padding: 16 }}>
          {step === 'done' ? (
            <Card>
              <View style={{ padding: 24, alignItems: 'center' }}>
                <Text style={{ fontSize: 48, marginBottom: 16 }}>✅</Text>
                <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.gray[800] }}>Transfer Complete</Text>
                <Text style={{ fontSize: fontSize.md, color: colors.gray[500], textAlign: 'center', marginTop: 8 }}>
                  Ownership has been transferred successfully.
                </Text>
                <Button title="Done" onPress={() => router.back()} style={{ marginTop: 24 }} />
              </View>
            </Card>
          ) : (
            <>
              {step === 'select' && (
                <>
                  <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[700], marginBottom: 8 }}>Select Device</Text>
                  {devices.length === 0 ? (
                    <Card style={{ padding: 16, marginBottom: 16 }}>
                      <Text style={{ color: colors.gray[500] }}>No devices to transfer</Text>
                    </Card>
                  ) : (
                    devices.map((d) => (
                      <Card
                        key={d.id}
                        onPress={() => setSelectedDeviceId(d.id)}
                        style={{
                          marginBottom: 8,
                          borderColor: selectedDeviceId === d.id ? colors.primary[500] : colors.gray[200],
                          borderWidth: selectedDeviceId === d.id ? 2 : 1,
                        }}
                      >
                        <View style={{ padding: 14 }}>
                          <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{d.brand} {d.model}</Text>
                          {d.imei && <Text style={{ fontSize: fontSize.sm, color: colors.gray[400] }}>IMEI: {d.imei}</Text>}
                        </View>
                      </Card>
                    ))
                  )}

                  <Input label="Recipient Email" placeholder="Email of the new owner" value={recipientEmail} onChangeText={setRecipientEmail} keyboardType="email-address" autoCapitalize="none" />
                  <Button title="Initiate Transfer" onPress={handleInitiate} loading={submitting} icon="↔️" />
                </>
              )}

              {step === 'otp' && (
                <Card>
                  <View style={{ padding: 16 }}>
                    <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginBottom: 8 }}>Enter OTP</Text>
                    <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginBottom: 16 }}>
                      An OTP has been sent to the recipient's email.
                    </Text>
                    <Input placeholder="Enter OTP code" value={otp} onChangeText={setOtp} keyboardType="number-pad" />
                    <Button title="Verify OTP" onPress={handleVerifyOtp} loading={submitting} />
                  </View>
                </Card>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
