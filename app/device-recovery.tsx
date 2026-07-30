import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api, { getAuthToken } from '../src/api/client';
import { useToast } from '../src/contexts/ToastContext';
import { spacing, fontSize, borderRadius } from '../src/constants/theme';
import { useTheme } from '../src/contexts/ThemeContext';

interface RecoverableDevice {
  id: string;
  brand: string;
  model: string;
  imei?: string;
  status: string;
  case_id?: string;
  reported_at?: string;
}

export default function DeviceRecoveryScreen() {
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [devices, setDevices] = useState<RecoverableDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<RecoverableDevice | null>(null);
  const [step, setStep] = useState<'list' | 'confirm' | 'success'>('list');
  const [processing, setProcessing] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    loadDevices();
  }, []);

  const loadDevices = async () => {
    setLoading(true);
    try {
      const data: any = await api.get('/api/device-management?status=stolen,lost');
      const list = Array.isArray(data) ? data : data?.data || data?.devices || [];
      setDevices(list.filter((d: any) => d.status === 'stolen' || d.status === 'lost'));
    } catch {
      showToast('Failed to load devices', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStartRecovery = (device: RecoverableDevice) => {
    setSelectedDevice(device);
    setStep('confirm');
  };

  const proceedRecovery = async () => {
    if (!selectedDevice) return;
    setProcessing(true);
    try {
      const payload = { deviceId: selectedDevice.id, servicePackage: 'standard' };
      const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3006/api'}/recovery-services/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await getAuthToken()}` },
        body: JSON.stringify(payload),
      });
      if (res.status === 402) {
        setSelectedDevice(null);
        setStep('list');
        router.push({ pathname: '/mfa-challenge', params: { actionType: 'device_recovery', actionLabel: 'Device Recovery' } });
        return;
      }
      if (!res.ok) throw new Error('Recovery request failed');
      setStep('success');
      showToast('Recovery request submitted', 'success');
    } catch (e: any) {
      showToast(e.message || 'Failed to submit recovery request', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : colors.white;
  const textColor = isDark ? colors.gray[100] : colors.gray[800];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <View style={{ padding: spacing[6], paddingTop: spacing[4], backgroundColor: colors.primary[600], flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name="shield-checkmark" size={22} color="#fff" />
          </View>
          <View>
            <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff' }}>Device Recovery</Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>Recover your reported device</Text>
          </View>
        </View>

        <ScrollView style={{ flex: 1, padding: spacing[4] }}>
          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 }}>
              <ActivityIndicator size="large" color={colors.primary[600]} />
            </View>
          ) : step === 'success' ? (
            <View style={{ backgroundColor: cardBg, borderRadius: 16, padding: spacing[6], alignItems: 'center', marginTop: spacing[8] }}>
              <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(16,185,129,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                <Ionicons name="checkmark-circle" size={48} color={colors.green[500]} />
              </View>
              <Text style={{ fontSize: 20, fontWeight: '700', color: textColor, marginBottom: 8 }}>Recovery Initiated</Text>
              <Text style={{ fontSize: 14, color: colors.gray[500], textAlign: 'center', marginBottom: 24 }}>
                Your recovery request for {selectedDevice?.brand} {selectedDevice?.model} has been submitted.
              </Text>
              <TouchableOpacity
                onPress={() => { setStep('list'); setSelectedDevice(null); loadDevices() }}
                style={{ backgroundColor: colors.primary[600], paddingVertical: 12, paddingHorizontal: 32, borderRadius: 10 }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : step === 'confirm' && selectedDevice ? (
            <View style={{ backgroundColor: cardBg, borderRadius: 16, padding: spacing[5], marginTop: spacing[4] }}>
              <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(245,158,11,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 }}>
                  <Ionicons name="warning" size={28} color={colors.yellow[500]} />
                </View>
                <Text style={{ fontSize: 18, fontWeight: '700', color: textColor }}>Recover Device</Text>
                <Text style={{ fontSize: 13, color: colors.gray[500], marginTop: 4 }}>Request recovery of your reported device</Text>
              </View>
              <View style={{ backgroundColor: isDark ? colors.gray[700] : colors.gray[100], borderRadius: 12, padding: spacing[4], marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 13, color: colors.gray[500] }}>Device</Text>
                  <Text style={{ fontWeight: '600', color: textColor }}>{selectedDevice.brand} {selectedDevice.model}</Text>
                </View>
                {selectedDevice.imei && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text style={{ fontSize: 13, color: colors.gray[500] }}>IMEI</Text>
                    <Text style={{ fontWeight: '600', color: textColor }}>{selectedDevice.imei}</Text>
                  </View>
                )}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 13, color: colors.gray[500] }}>Status</Text>
                  <Text style={{ fontWeight: '600', color: colors.red[500], textTransform: 'capitalize' }}>{selectedDevice.status}</Text>
                </View>
                {selectedDevice.reported_at && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 13, color: colors.gray[500] }}>Reported</Text>
                    <Text style={{ fontWeight: '600', color: textColor }}>{new Date(selectedDevice.reported_at).toLocaleDateString()}</Text>
                  </View>
                )}
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity
                  onPress={() => { setStep('list'); setSelectedDevice(null) }}
                  style={{ flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center' }}
                >
                  <Text style={{ color: textColor, fontWeight: '600' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={proceedRecovery}
                  disabled={processing}
                  style={{ flex: 1, backgroundColor: colors.primary[600], paddingVertical: 12, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}
                >
                  {processing ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Ionicons name="shield-checkmark" size={18} color="#fff" />
                  )}
                  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>{processing ? 'Processing...' : 'Start Recovery'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : devices.length === 0 ? (
            <View style={{ backgroundColor: cardBg, borderRadius: 16, padding: spacing[6], alignItems: 'center', marginTop: spacing[8] }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: isDark ? colors.gray[700] : colors.gray[200], justifyContent: 'center', alignItems: 'center', marginBottom: 12 }}>
                <Ionicons name="phone-portrait" size={32} color={colors.gray[400]} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: '600', color: textColor, marginBottom: 4 }}>No Recoverable Devices</Text>
              <Text style={{ fontSize: 13, color: colors.gray[500], textAlign: 'center' }}>
                You don't have any devices currently reported as stolen or lost
              </Text>
            </View>
          ) : (
            <View style={{ gap: spacing[3], marginTop: spacing[2] }}>
              {devices.map((device) => (
                <View key={device.id} style={{ backgroundColor: cardBg, borderRadius: 14, padding: spacing[4], borderWidth: 1, borderColor: isDark ? colors.gray[700] : colors.gray[200] }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(239,68,68,0.1)', justifyContent: 'center', alignItems: 'center' }}>
                      <Ionicons name="phone-portrait" size={22} color={colors.red[500]} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '600', color: textColor }}>{device.brand} {device.model}</Text>
                      {device.imei && <Text style={{ fontSize: 12, color: colors.gray[500] }}>IMEI: {device.imei}</Text>}
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <View style={{ backgroundColor: device.status === 'stolen' ? colors.red[100] : colors.yellow[50], paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }}>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: device.status === 'stolen' ? colors.red[600] : colors.yellow[600], textTransform: 'capitalize' }}>{device.status}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleStartRecovery(device)}
                    style={{ backgroundColor: colors.primary[600], paddingVertical: 10, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}
                  >
                    <Ionicons name="shield-checkmark" size={16} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '600', fontSize: 14 }}>Request Recovery</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}
