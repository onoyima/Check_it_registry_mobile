import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function DeviceCheckScreen() {
  const { isDark } = useTheme();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleCheck = async () => {
    if (!query.trim()) {
      Alert.alert('Error', 'Enter an IMEI or serial number');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await api.get<{ device: any }>(`/public-check?q=${encodeURIComponent(query.trim())}`);
      setResult(res.device || { message: 'No device found with that identifier' });
    } catch (err: any) {
      setResult({ error: err.message });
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
            Device Check
          </Text>
          <Text style={{ color: '#a7f3d0', marginTop: 4 }}>
            Check if a device is reported stolen or lost
          </Text>
        </View>

        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 }}>
            IMEI or Serial Number
          </Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: '#d1d5db',
              borderRadius: 10,
              padding: 14,
              fontSize: 16,
              backgroundColor: isDark ? '#1f2937' : '#fff',
            }}
            placeholder="Enter IMEI or serial number"
            value={query}
            onChangeText={setQuery}
          />

          <TouchableOpacity
            onPress={handleCheck}
            disabled={loading}
            style={{
              backgroundColor: '#3b82f6',
              padding: 16,
              borderRadius: 10,
              alignItems: 'center',
              marginTop: 16,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Check Device</Text>
            )}
          </TouchableOpacity>

          {result && (
            <View
              style={{
                marginTop: 24,
              backgroundColor: isDark ? '#1f2937' : '#fff',
                padding: 16,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: result.error ? '#fecaca' : '#d1fae5',
              }}
            >
              {result.error ? (
                <Text style={{ color: '#ef4444', fontSize: 14 }}>{result.error}</Text>
              ) : result.imei ? (
                <>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#111827' }}>
                    {result.brand} {result.model}
                  </Text>
                  <Text style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>IMEI: {result.imei}</Text>
                  <View
                    style={{
                      backgroundColor: result.status === 'stolen' || result.status === 'lost' ? '#fef2f2' : '#ecfdf5',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 12,
                    }}
                  >
                    <Text
                      style={{
                        color: result.status === 'stolen' || result.status === 'lost' ? '#ef4444' : '#10b981',
                        fontWeight: '600',
                      }}
                    >
                      Status: {result.status}
                    </Text>
                  </View>
                </>
              ) : (
                <Text style={{ color: '#6b7280', fontSize: 14 }}>{result.message || 'Device not found'}</Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
