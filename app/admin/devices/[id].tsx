import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../../src/api/client';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { Card, CardRow } from '../../../src/components/Card';
import { Badge } from '../../../src/components/Badge';
import { Button } from '../../../src/components/Button';
import { statusColors, fontSize, spacing } from '../../../src/constants/theme';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Device } from '../../../src/types';
import { withProtectedRoute } from '../../../src/components/ProtectedRoute';

function AdminDeviceDetailScreen() {
  const { colors, isDark } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDevice();
  }, [id]);

  const fetchDevice = async () => {
    try {
      const res = await api.get<{ device: Device }>(`/admin-dashboard/devices/${id}`);
      setDevice(res.device);
    } catch (err: any) {
      console.error('Failed to load device:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color={colors.primary[600]} style={{ flex: 1, justifyContent: 'center' }} />;
  if (!device) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
      <Text style={{ fontSize: fontSize.lg, color: colors.gray[500] }}>Device not found</Text>
      <Button title="Go Back" onPress={() => router.back()} variant="outline" style={{ marginTop: spacing.lg }} />
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title={device.brand + ' ' + device.model} subtitle={`IMEI: ${device.imei || 'N/A'}`} />
      <View style={{ padding: spacing.lg }}>
        <Card style={{ marginBottom: spacing.lg }}>
          <CardRow label="Status" value={device.status} valueColor={statusColors[device.status]} />
          <CardRow label="Verification" value={device.is_verified ? 'Verified' : 'Unverified'} valueColor={device.is_verified ? colors.primary[500] : colors.red[500]} />
          <CardRow label="Serial Number" value={device.serial_number || 'N/A'} />
          <CardRow label="Device ID" value={device.id} />
        </Card>

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Button title="Back to List" onPress={() => router.back()} variant="outline" style={{ flex: 1 }} />
        </View>
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminDeviceDetailScreen, ['admin']);
