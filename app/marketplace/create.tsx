import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { colors, fontSize } from '../../src/constants/theme';
import { Device } from '../../src/types';

export default function CreateListingScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingDevices, setFetchingDevices] = useState(true);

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
      setFetchingDevices(false);
    }
  };

  const handleCreate = async () => {
    if (!selectedDeviceId) { Alert.alert('Error', 'Select a device'); return; }
    if (!title.trim()) { Alert.alert('Error', 'Enter a title'); return; }
    if (!price || isNaN(Number(price)) || Number(price) <= 0) { Alert.alert('Error', 'Enter a valid price'); return; }

    setLoading(true);
    try {
      await api.post('/marketplace', {
        device_id: selectedDeviceId,
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
      });
      Alert.alert('Success', 'Listing created!', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Create Listing" subtitle="Sell a device" />
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[700], marginBottom: 8 }}>Device</Text>
          {fetchingDevices ? (
            <Text style={{ color: colors.gray[400] }}>Loading devices...</Text>
          ) : devices.length === 0 ? (
            <Card style={{ padding: 16, marginBottom: 16 }}>
              <Text style={{ color: colors.gray[500] }}>No devices registered. Register a device first.</Text>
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
                  {d.imei && <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], marginTop: 2 }}>IMEI: {d.imei}</Text>}
                </View>
              </Card>
            ))
          )}

          <Input label="Listing Title" placeholder="e.g. Samsung Galaxy S24 - Mint Condition" value={title} onChangeText={setTitle} />
          <Input label="Description" placeholder="Describe the device condition, accessories, etc." value={description} onChangeText={setDescription} multiline style={{ minHeight: 100, textAlignVertical: 'top' as any }} />
          <Input label="Price (₦)" placeholder="Enter amount" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />

          <Button title="Create Listing" onPress={handleCreate} loading={loading} style={{ marginTop: 8 }} icon="🏪" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
