import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { EmptyState } from '../../src/components/EmptyState';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function LEAAlertsScreen() {
  const { colors, isDark } = useTheme();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await api.get<{ alerts: any[] }>('/lea-portal/alerts');
      setAlerts(res.alerts || []);
    } catch {
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="LEA Alerts" subtitle="Real-time alerts" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : alerts.length === 0 ? (
          <EmptyState icon="🔔" title="No alerts" description="No alerts at this time" />
        ) : (
          alerts.map((a, i) => (
            <View
              key={a.id || i}
              style={{
                backgroundColor: colors.white,
                padding: 14,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
                borderLeftWidth: 4,
                borderLeftColor: a.priority === 'high' ? colors.red[500] : a.priority === 'medium' ? colors.yellow[500] : colors.blue[500],
              }}
            >
              <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{a.title || a.message}</Text>
              <Text style={{ fontSize: 12, color: colors.gray[400], marginTop: 4 }}>{new Date(a.created_at).toLocaleString()}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(LEAAlertsScreen, ['lea']);
