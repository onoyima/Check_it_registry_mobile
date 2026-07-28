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

function LEARecoveryScreen() {
  const { colors, isDark } = useTheme();
  const [recoveries, setRecoveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecoveries();
  }, []);

  const fetchRecoveries = async () => {
    try {
      const res = await api.get<{ recoveries: any[] }>('/lea-portal/recovery');
      setRecoveries(res.recoveries || []);
    } catch {
      setRecoveries([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Recovery Coordination" subtitle="Device recovery operations" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : recoveries.length === 0 ? (
          <EmptyState icon="🔄" title="No recoveries" description="No active recovery operations" />
        ) : (
          recoveries.map((r) => (
            <Card key={r.id} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14 }}>
                <CardRow label="Case" value={r.case_id || 'N/A'} />
                <CardRow label="Status" value={r.status} valueColor={statusColors[r.status]} />
                {r.device_info && <CardRow label="Device" value={r.device_info} />}
                <CardRow label="Date" value={new Date(r.created_at).toLocaleDateString()} />
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(LEARecoveryScreen, ['lea']);
