import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function PaymentMethodSelectionScreen() {
  const { colors, isDark } = useTheme();
  const [methods, setMethods] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMethods();
  }, []);

  const fetchMethods = async () => {
    try {
      const res = await api.get<{ methods: any[] }>('/payments/methods');
      setMethods(res.methods || []);
    } catch {
      setMethods([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = () => {
    if (!selectedId) { Alert.alert('Error', 'Select a payment method'); return; }
    router.back();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Select Payment Method" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : methods.length === 0 ? (
          <>
            <EmptyState icon="💳" title="No payment methods" description="Add a payment method first" />
            <Button title="Add Payment Method" onPress={() => router.push('/payment/add-method')} style={{ marginTop: 16 }} />
          </>
        ) : (
          methods.map((m) => (
            <Card
              key={m.id}
              onPress={() => setSelectedId(m.id)}
              style={{
                marginBottom: 8,
                borderColor: selectedId === m.id ? colors.primary[500] : colors.gray[200],
                borderWidth: selectedId === m.id ? 2 : 1,
              }}
            >
              <View style={{ padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{m.account_name}</Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>****{m.account_number?.slice(-4)}</Text>
                </View>
                <Text style={{ color: colors.gray[400], textTransform: 'capitalize', fontSize: fontSize.sm }}>{m.type}</Text>
              </View>
            </Card>
          ))
        )}

        {methods.length > 0 && (
          <Button title="Confirm Selection" onPress={handleSelect} style={{ marginTop: 20 }} disabled={!selectedId} />
        )}
      </View>
    </ScrollView>
  );
}
