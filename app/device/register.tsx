import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';

export default function DeviceRegisterScreen() {
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [imei, setImei] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [type, setType] = useState('');
  const [color, setColor] = useState('');
  const [year, setYear] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!brand.trim() || !model.trim()) {
      Alert.alert('Error', 'Brand and model are required');
      return;
    }

    setLoading(true);
    try {
      await api.post('/device-management/register', {
        brand: brand.trim(),
        model: model.trim(),
        imei: imei.trim() || undefined,
        serial_number: serialNumber.trim() || undefined,
        type: type.trim() || undefined,
        color: color.trim() || undefined,
        year: year ? parseInt(year) : undefined,
      });
      Alert.alert('Success', 'Device registered successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to register device');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f9fafb' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={{ flex: 1 }}>
        <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 }}>
            Register Device
          </Text>
        </View>

        <View style={{ padding: 16 }}>
          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>Brand *</Text>
            <TextInput style={inputStyle} placeholder="e.g. Samsung, Apple" value={brand} onChangeText={setBrand} />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>Model *</Text>
            <TextInput style={inputStyle} placeholder="e.g. Galaxy S24, iPhone 16" value={model} onChangeText={setModel} />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>IMEI</Text>
            <TextInput style={inputStyle} placeholder="15-digit IMEI number" value={imei} onChangeText={setImei} keyboardType="number-pad" />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>Serial Number</Text>
            <TextInput style={inputStyle} placeholder="Device serial number" value={serialNumber} onChangeText={setSerialNumber} />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>Device Type</Text>
            <TextInput style={inputStyle} placeholder="e.g. Smartphone, Laptop, Tablet" value={type} onChangeText={setType} />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>Color</Text>
            <TextInput style={inputStyle} placeholder="e.g. Black, Silver" value={color} onChangeText={setColor} />
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text style={labelStyle}>Year</Text>
            <TextInput style={inputStyle} placeholder="e.g. 2024" value={year} onChangeText={setYear} keyboardType="number-pad" />
          </View>

          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            style={{
              backgroundColor: '#059669',
              padding: 16,
              borderRadius: 10,
              alignItems: 'center',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Register Device</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const labelStyle = {
  fontSize: 14,
  fontWeight: '600' as const,
  color: '#374151',
  marginBottom: 6,
};

const inputStyle = {
  borderWidth: 1,
  borderColor: '#d1d5db',
  borderRadius: 10,
  padding: 14,
  fontSize: 16,
  backgroundColor: '#fff',
};
