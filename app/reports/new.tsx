import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function ReportIncidentScreen() {
  const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
  const { isDark } = useTheme();
  const [type, setType] = useState<'theft' | 'loss' | 'found'>('theft');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please provide a description');
      return;
    }

    setLoading(true);
    try {
      await api.post('/report-management', {
        device_id: deviceId,
        type,
        description: description.trim(),
      });
      Alert.alert('Report Submitted', 'Your incident has been reported.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const types = [
    { key: 'theft', label: 'Theft', color: '#ef4444' },
    { key: 'loss', label: 'Lost', color: '#f59e0b' },
    { key: 'found', label: 'Found', color: '#3b82f6' },
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#f9fafb' }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 }}>Report Incident</Text>
        </View>

        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 }}>Incident Type</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
            {types.map((t) => (
              <TouchableOpacity
                key={t.key}
                onPress={() => setType(t.key as any)}
                style={{
                  flex: 1,
                  backgroundColor: type === t.key ? t.color : isDark ? '#1f2937' : '#fff',
                  padding: 12,
                  borderRadius: 10,
                  alignItems: 'center',
                  borderWidth: type === t.key ? 0 : 1,
                  borderColor: '#d1d5db',
                }}
              >
                <Text style={{ color: type === t.key ? '#fff' : t.color, fontWeight: '600' }}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 }}>Description</Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: '#d1d5db',
              borderRadius: 10,
              padding: 14,
              fontSize: 16,
              backgroundColor: isDark ? '#1f2937' : '#fff',
              minHeight: 120,
              textAlignVertical: 'top',
            }}
            placeholder="Describe what happened..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={{ backgroundColor: '#059669', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 24, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Submit Report</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
