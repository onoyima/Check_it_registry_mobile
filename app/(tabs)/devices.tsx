import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { api } from '../../src/api/client';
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

  const statusColors: Record<string, string> = {
    registered: '#10b981',
    stolen: '#ef4444',
    lost: '#f59e0b',
    found: '#3b82f6',
    transferred: '#8b5cf6',
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9fafb' }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff' }}>My Devices</Text>
        <Text style={{ color: '#a7f3d0', marginTop: 4 }}>{devices.length} device(s) registered</Text>
      </View>

      <View style={{ padding: 16 }}>
        <TouchableOpacity
          onPress={() => router.push('/device/register')}
          style={{
            backgroundColor: '#059669',
            padding: 14,
            borderRadius: 10,
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>+ Register New Device</Text>
        </TouchableOpacity>

        {devices.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Text style={{ fontSize: 40 }}>📱</Text>
            <Text style={{ fontSize: 16, color: '#6b7280', marginTop: 12 }}>No devices registered yet</Text>
            <Text style={{ fontSize: 14, color: '#9ca3af', marginTop: 4 }}>Tap above to register your first device</Text>
          </View>
        ) : (
          devices.map((device) => (
            <TouchableOpacity
              key={device.id}
              onPress={() => router.push(`/device/${device.id}`)}
              style={{
                backgroundColor: '#fff',
                padding: 16,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#e5e7eb',
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#111827' }}>
                    {device.brand} {device.model}
                  </Text>
                  {device.imei && (
                    <Text style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                      IMEI: {device.imei}
                    </Text>
                  )}
                </View>
                <View
                  style={{
                    backgroundColor: statusColors[device.status] || '#6b7280',
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 20,
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
                    {device.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
