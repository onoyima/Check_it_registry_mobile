import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, statusColors, fontSize } from '../../src/constants/theme';

export default function LEACasesScreen() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const res = await api.get<{ cases: any[] }>('/lea-portal/cases');
      setCases(res.cases || []);
    } catch {
      setCases([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Case Management" subtitle={`${cases.length} case(s)`} />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : cases.length === 0 ? (
          <EmptyState icon="📁" title="No cases" description="No assigned cases" />
        ) : (
          cases.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => router.push(`/lea/cases/${c.id}`)}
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
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>
                    {c.case_id || `Case #${c.id.slice(0, 8)}`}
                  </Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], marginTop: 2 }}>
                    {c.type} • {new Date(c.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Badge label={c.status} color={statusColors[c.status]} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
