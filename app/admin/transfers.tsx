import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminTransferHistoryScreen() {
  const { colors, isDark } = useTheme();
  const [transfers, setTransfers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransfers();
  }, []);

  const fetchTransfers = async () => {
    try {
      const res = await api.get<{ transfers: any[] }>('/admin-dashboard/transfers');
      setTransfers(res.transfers || []);
    } catch {
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Transfer History" subtitle="All device transfers" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : transfers.length === 0 ? (
          <EmptyState icon="↔️" title="No transfers" description="No device transfers recorded" />
        ) : (
          transfers.map((t) => (
            <Card key={t.id} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14 }}>
                <CardRow label="From" value={t.from_email || t.from_user_id || 'N/A'} />
                <CardRow label="To" value={t.to_email || t.to_user_id || 'N/A'} />
                <CardRow label="Status" value={t.status} valueColor={statusColors[t.status]} />
                <CardRow label="Date" value={new Date(t.created_at).toLocaleDateString()} />
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminTransferHistoryScreen, ['admin']);
