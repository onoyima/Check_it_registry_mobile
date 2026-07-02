import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, statusColors, fontSize } from '../../src/constants/theme';

export default function DeviceVerificationStatusScreen() {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get<{ devices: any[] }>('/device-management/my-devices');
      setDevices(res.devices || []);
    } catch {
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Verification Status" subtitle="Device verification details" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : devices.length === 0 ? (
          <EmptyState icon="📱" title="No devices" description="Register a device to see its verification status" />
        ) : (
          devices.map((d) => (
            <Card key={d.id} style={{ marginBottom: 12 }}>
              <View style={{ padding: 14 }}>
                <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800] }}>{d.brand} {d.model}</Text>
                <CardRow label="Verification" value={d.is_verified ? 'Verified' : 'Pending'} valueColor={d.is_verified ? colors.primary[500] : colors.yellow[500]} />
                {d.verified_at && <CardRow label="Verified At" value={new Date(d.verified_at).toLocaleDateString()} />}
                <CardRow label="Status" value={d.status} valueColor={statusColors[d.status]} />
                <Badge
                  label={d.is_verified ? '✓ Verified' : '⏳ Pending'}
                  color={d.is_verified ? colors.primary[500] : colors.yellow[500]}
                  style={{ marginTop: 8 }}
                />
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}
