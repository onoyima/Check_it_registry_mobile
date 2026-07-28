import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { EmptyState } from '../../src/components/EmptyState';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminLEAManagementScreen() {
  const { colors, isDark } = useTheme();
  const [agencies, setAgencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      const res = await api.get<{ agencies: any[] }>('/admin-dashboard/lea-agencies');
      setAgencies(res.agencies || []);
    } catch {
      setAgencies([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="LEA Management" subtitle="Law enforcement agencies" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : agencies.length === 0 ? (
          <EmptyState icon="👮" title="No agencies" description="No law enforcement agencies registered" />
        ) : (
          agencies.map((a) => (
            <TouchableOpacity
              key={a.id}
              style={{
                backgroundColor: colors.white,
                padding: 14,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{a.name}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{a.region} • {a.email}</Text>
              <Text style={{ fontSize: fontSize.sm, color: a.is_active ? colors.primary[500] : colors.red[500] }}>
                {a.is_active ? 'Active' : 'Inactive'}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminLEAManagementScreen, ['admin']);
