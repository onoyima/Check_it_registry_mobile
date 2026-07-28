import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { EmptyState } from '../../src/components/EmptyState';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminAuditTrailScreen() {
  const { colors, isDark } = useTheme();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get<{ logs: any[] }>('/audit-trail');
      setLogs(res.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Audit Trail" subtitle="System activity log" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : logs.length === 0 ? (
          <EmptyState icon="📜" title="No logs" description="Audit trail is empty" />
        ) : (
          logs.map((log, i) => (
            <Card key={log.id || i} style={{ marginBottom: 8 }}>
              <View style={{ padding: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800], flex: 1 }} numberOfLines={1}>
                    {log.action}
                  </Text>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[400] }}>
                    {new Date(log.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: 4 }}>
                  {log.description || `${log.action} by ${log.user_name || log.user_id || 'system'}`}
                </Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminAuditTrailScreen, ['admin']);
