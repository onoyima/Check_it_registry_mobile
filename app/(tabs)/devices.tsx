import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, statusColors, fontSize, spacing, borderRadius } from '../../src/constants/theme';
import { Device } from '../../src/types';

export default function DevicesScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ padding: spacing['2xl'], paddingTop: 60, backgroundColor: colors.primary[600] }}>
        <Text style={{ fontSize: fontSize['3xl'], fontWeight: '700', color: colors.white }}>My Devices</Text>
        <Text style={{ color: colors.primary[200], marginTop: spacing.xs }}>{devices.length} device(s) registered</Text>
      </View>

      <View style={{ padding: spacing.lg }}>
        <Button title="+ Register New Device" onPress={() => router.push('/device/register')} style={{ marginBottom: spacing.lg }} />

        {devices.length === 0 ? (
          <EmptyState icon="📱" title="No devices registered yet" description="Tap above to register your first device" />
        ) : (
          devices.map((device) => (
            <TouchableOpacity
              key={device.id}
              onPress={() => router.push(`/device/${device.id}`)}
              style={{
                backgroundColor: colors.white,
                padding: spacing.lg,
                borderRadius: borderRadius.lg,
                marginBottom: spacing.md,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[900] }}>
                    {device.brand} {device.model}
                  </Text>
                  {device.imei && (
                    <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing.xs }}>
                      IMEI: {device.imei}
                    </Text>
                  )}
                </View>
                <Badge label={device.status} color={statusColors[device.status]} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
