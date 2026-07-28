import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { EmptyState } from '../../src/components/EmptyState';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function LEACommunicationScreen() {
  const { colors, isDark } = useTheme();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get<{ logs: any[] }>('/lea-portal/communication');
      setLogs(res.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Communication Log" subtitle="Case communications" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : logs.length === 0 ? (
          <EmptyState icon="💬" title="No communications" description="No communication records" />
        ) : (
          logs.map((log, i) => (
            <Card key={log.id || i} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{log.sender || 'System'}</Text>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[400] }}>
                    {new Date(log.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[600] }}>{log.message}</Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(LEACommunicationScreen, ['lea']);
