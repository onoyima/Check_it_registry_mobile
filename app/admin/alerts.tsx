import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminAlertsScreen() {
  const { colors, isDark } = useTheme();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await api.get<{ alerts: any[] }>('/admin-dashboard/alerts');
      setAlerts(res.alerts || []);
    } catch {
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Alerts" subtitle="System alerts and notifications" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : alerts.length === 0 ? (
          <EmptyState icon="🔔" title="No alerts" description="No alerts at this time" />
        ) : (
          alerts.map((a, i) => (
            <TouchableOpacity
              key={a.id || i}
              style={{
                backgroundColor: colors.white,
                padding: 14,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
                borderLeftWidth: 4,
                borderLeftColor: a.severity === 'high' ? colors.red[500] : a.severity === 'medium' ? colors.yellow[500] : colors.blue[500],
              }}
            >
              <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{a.title || a.message}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], marginTop: 4 }}>
                {new Date(a.created_at).toLocaleString()}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminAlertsScreen, ['admin']);
