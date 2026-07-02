import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useState, useEffect } from 'react';
import { TouchableOpacity } from 'react-native';
import { api } from '../../src/api/client';
import { Device } from '../../src/types';

export default function DeviceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDevice();
  }, [id]);

  const fetchDevice = async () => {
    try {
      const res = await api.get<{ device: Device }>(`/device-management/${id}`);
      setDevice(res.device);
    } catch {
      setDevice(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  if (!device) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <Text style={{ fontSize: 40 }}>📱</Text>
        <Text style={{ fontSize: 16, color: '#6b7280', marginTop: 12 }}>Device not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 }}>
          {device.brand} {device.model}
        </Text>
      </View>

      <View style={{ padding: 16 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e5e7eb' }}>
          <DetailRow label="Brand" value={device.brand} />
          <DetailRow label="Model" value={device.model} />
          {device.imei && <DetailRow label="IMEI" value={device.imei} />}
          {device.serial_number && <DetailRow label="Serial No." value={device.serial_number} />}
          {device.color && <DetailRow label="Color" value={device.color} />}
          {device.year && <DetailRow label="Year" value={String(device.year)} />}
          <DetailRow label="Status" value={device.status} />
          <DetailRow label="Verified" value={device.is_verified ? 'Yes' : 'No'} />
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
          <TouchableOpacity
            style={{ flex: 1, backgroundColor: '#ef4444', padding: 14, borderRadius: 10, alignItems: 'center' }}
            onPress={() => router.push(`/reports/new?deviceId=${device.id}` as any)}
          >
            <Text style={{ color: '#fff', fontWeight: '600' }}>Report Incident</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1, backgroundColor: '#8b5cf6', padding: 14, borderRadius: 10, alignItems: 'center' }}
            onPress={() => router.push(`/transfer?deviceId=${device.id}` as any)}
          >
            <Text style={{ color: '#fff', fontWeight: '600' }}>Transfer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
      <Text style={{ fontSize: 14, color: '#6b7280' }}>{label}</Text>
      <Text style={{ fontSize: 14, fontWeight: '500', color: '#111827', textTransform: 'capitalize' }}>{value}</Text>
    </View>
  );
}
