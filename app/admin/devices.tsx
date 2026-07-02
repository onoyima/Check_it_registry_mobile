import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, statusColors, fontSize } from '../../src/constants/theme';
import { Device } from '../../src/types';

export default function AdminDeviceManagementScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await api.get<{ devices: Device[] }>('/admin-dashboard/devices');
      setDevices(res.devices || []);
    } catch {
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Device Management" subtitle="All registered devices" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : devices.length === 0 ? (
          <EmptyState icon="📱" title="No devices" description="No devices registered in the system" />
        ) : (
          devices.map((d) => (
            <TouchableOpacity
              key={d.id}
              onPress={() => router.push(`/admin/devices/${d.id}`)}
              style={{
                backgroundColor: colors.white,
                padding: 14,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{d.brand} {d.model}</Text>
                  {d.imei && <Text style={{ fontSize: fontSize.sm, color: colors.gray[400] }}>IMEI: {d.imei}</Text>}
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Badge label={d.status} color={statusColors[d.status]} />
                  <Badge label={d.is_verified ? 'Verified' : 'Unverified'} color={d.is_verified ? colors.primary[500] : colors.gray[400]} />
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
