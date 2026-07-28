import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { LoadingScreen } from '../../src/components';
import { useToast } from '../../src/contexts/ToastContext';
import { spacing, fontSize, borderRadius, themeColors } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

interface FraudAlert {
  id: string;
  monitor_name: string;
  severity: string;
  risk_score: number;
  description: string;
  details: any;
  status: string;
  user_name?: string;
  user_email?: string;
  flagged_at: string;
}

const SEVERITY_COLORS: Record<string, string> = {
  low: themeColors.yellow,
  medium: themeColors.yellow,
  high: themeColors.red,
  critical: themeColors.red,
};

function AdminFraudAlertsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [alertData, statsData] = await Promise.all([
        api.get<{ alerts: FraudAlert[] }>('/revenue-admin/fraud-alerts?page=1&limit=50'),
        api.get<{ total: number; new: number; critical: number; resolved: number }>('/revenue-admin/fraud-alerts/stats'),
      ]);
      setAlerts(alertData?.alerts || alertData || []);
      setStats(statsData);
    } catch { showToast('Failed to load fraud alerts', 'error'); }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchData().finally(() => { setLoading(false); setRefreshing(false); }); }, [fetchData]));

  const onRefresh = () => { setRefreshing(true); fetchData().finally(() => setRefreshing(false)); };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/revenue-admin/fraud-alerts/${id}`, { status });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      if (selectedAlert?.id === id) setSelectedAlert(prev => prev ? { ...prev, status } : null);
      showToast(`Alert ${status}`, 'success');
    } catch { showToast('Update failed', 'error'); }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff' }}>Fraud Alerts</Text>
          </View>
          <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1] }}>Monitor suspicious activity</Text>
        </View>

        {stats && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3], padding: spacing[4] }}>
            {[
              { label: 'Total', value: stats.total || 0, color: themeColors.red },
              { label: 'New', value: stats.new || 0, color: themeColors.yellow },
              { label: 'Critical', value: stats.critical || 0, color: themeColors.red },
              { label: 'Resolved', value: stats.resolved || 0, color: themeColors.green },
            ].map(s => (
              <View key={s.label} style={{ flex: 1, minWidth: '45%', backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], alignItems: 'center' }}>
                <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: s.color }}>{s.value}</Text>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ padding: spacing[4] }}>
          {alerts.length === 0 ? (
            <View style={{ alignItems: 'center', padding: spacing[8] }}>
              <Ionicons name="shield-checkmark-outline" size={56} color={themeColors.green} />
              <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[900], marginTop: spacing[4] }}>No Fraud Alerts</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing[1] }}>Your fraud detection system is running smoothly</Text>
            </View>
          ) : (
            alerts.map(alert => (
              <TouchableOpacity
                key={alert.id}
                onPress={() => setSelectedAlert(alert)}
                style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], marginBottom: spacing[3], borderLeftWidth: 4, borderLeftColor: SEVERITY_COLORS[alert.severity] || colors.gray[300] }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[900], textTransform: 'capitalize' }}>
                      {alert.monitor_name?.replace(/_/g, ' ')}
                    </Text>
                    <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing[1] }} numberOfLines={2}>
                      {alert.description}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], marginLeft: spacing[2] }}>
                    <Ionicons name="alert-circle" size={16} color={alert.risk_score >= 70 ? themeColors.red : themeColors.yellow} />
                    <Text style={{ fontSize: fontSize.sm, fontWeight: '700', color: alert.risk_score >= 70 ? themeColors.red : themeColors.yellow }}>
                      {alert.risk_score}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[2] }}>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[400] }}>
                    {new Date(alert.flagged_at).toLocaleDateString()}
                  </Text>
                  <View style={{ paddingVertical: 2, paddingHorizontal: 8, borderRadius: 8, backgroundColor: alert.status === 'new' ? colors.yellow[50] : alert.status === 'reviewing' ? colors.blue[50] : colors.green[50] }}>
                    <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color: alert.status === 'new' ? themeColors.yellow : alert.status === 'reviewing' ? themeColors.blue : themeColors.green, textTransform: 'capitalize' }}>
                      {alert.status}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={!!selectedAlert} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.gray[50], borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'], padding: spacing[6], maxHeight: '80%' }}>
            <View style={{ width: 40, height: 4, backgroundColor: colors.gray[300], borderRadius: 2, alignSelf: 'center', marginBottom: spacing[4] }} />
            {selectedAlert && (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[4] }}>
                  <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900], textTransform: 'capitalize' }}>
                    {selectedAlert.monitor_name?.replace(/_/g, ' ')}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedAlert(null)}>
                    <Ionicons name="close" size={24} color={colors.gray[500]} />
                  </TouchableOpacity>
                </View>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[700], marginBottom: spacing[4] }}>{selectedAlert.description}</Text>
                {selectedAlert.details && (
                  <View style={{ backgroundColor: isDark ? colors.gray[800] : '#f3f4f6', borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4] }}>
                    <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>
                      {JSON.stringify(selectedAlert.details, null, 2)}
                    </Text>
                  </View>
                )}
                <View style={{ flexDirection: 'row', gap: spacing[3], marginBottom: spacing[4] }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Risk Score</Text>
                    <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: selectedAlert.risk_score >= 70 ? themeColors.red : themeColors.yellow }}>
                      {selectedAlert.risk_score}/100
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Severity</Text>
                    <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: SEVERITY_COLORS[selectedAlert.severity], textTransform: 'capitalize' }}>
                      {selectedAlert.severity}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                  {selectedAlert.status === 'new' && (
                    <TouchableOpacity onPress={() => { updateStatus(selectedAlert.id, 'reviewing'); setSelectedAlert(null); }} style={{ flex: 1, backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, height: 44, justifyContent: 'center', alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontWeight: '600' }}>Start Review</Text>
                    </TouchableOpacity>
                  )}
                  {selectedAlert.status === 'reviewing' && (
                    <>
                      <TouchableOpacity onPress={() => { updateStatus(selectedAlert.id, 'dismissed'); setSelectedAlert(null); }} style={{ flex: 1, backgroundColor: colors.gray[200], borderRadius: borderRadius.lg, height: 44, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ color: colors.gray[700], fontWeight: '600' }}>Dismiss</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => { updateStatus(selectedAlert.id, 'resolved'); setSelectedAlert(null); }} style={{ flex: 1, backgroundColor: themeColors.green, borderRadius: borderRadius.lg, height: 44, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Resolve</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default withProtectedRoute(AdminFraudAlertsScreen, ['admin']);
