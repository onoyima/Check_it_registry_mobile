import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Card, Badge, EmptyState, LoadingScreen } from '../../src/components';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { Report } from '../../src/types';

export default function ReportsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'lost' | 'found' | 'stolen'>('all');

  const fetchReports = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Report[]>(`/api/report-management${filter !== 'all' ? `?type=${filter}` : ''}`);
      setReports(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load reports.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useFocusEffect(useCallback(() => { setLoading(true); fetchReports(); }, [fetchReports]));

  const onRefresh = () => { setRefreshing(true); fetchReports(); };

  const filters = ['all', 'lost', 'found', 'stolen'] as const;

  if (loading && !refreshing) return <LoadingScreen />;

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';
  const textColor = isDark ? colors.gray[100] : colors.gray[900];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff' }}>Reports</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/reports/create')} style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: borderRadius.lg, padding: spacing[2] }}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[3], gap: spacing[2], backgroundColor: bgColor }}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={{ paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderRadius: borderRadius.full, backgroundColor: filter === f ? colors.primary[600] : isDark ? colors.gray[700] : colors.gray[200] }}
          >
            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: filter === f ? '#fff' : isDark ? colors.gray[300] : colors.gray[600], textTransform: 'capitalize' }}>
              {f === 'all' ? 'All' : f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchReports(); }} />
      ) : reports.length === 0 ? (
        <EmptyState icon="flag-outline" title="No reports" message="No reports have been filed yet" actionLabel="Create Report" onAction={() => router.push('/reports/create')} />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => {
            const isDanger = item.type === 'loss' || item.type === 'stolen';
            return (
              <TouchableOpacity onPress={() => router.push(`/reports/${item.id}`)}>
                <Card style={{ marginBottom: spacing[3] }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: (isDanger ? colors.red[500] : colors.green[500]) + '20', justifyContent: 'center', alignItems: 'center' }}>
                      <Ionicons name={isDanger ? 'warning-outline' : 'location-outline'} size={22} color={isDanger ? colors.red[500] : colors.green[500]} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: textColor, textTransform: 'capitalize' }}>{item.type} Device</Text>
                      <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }} numberOfLines={1}>{item.description}</Text>
                      <View style={{ flexDirection: 'row', gap: spacing[2], marginTop: spacing[2] }}>
                        <Badge variant={item.status === 'resolved' ? 'success' : item.status === 'open' ? 'error' : 'warning'}>
                          {item.status?.replace(/_/g, ' ')}
                        </Badge>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
                  </View>
                </Card>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
