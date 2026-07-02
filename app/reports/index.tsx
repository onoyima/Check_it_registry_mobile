import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, statusColors, fontSize } from '../../src/constants/theme';
import { Report } from '../../src/types';

export default function ReportsListScreen() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get<{ reports: Report[] }>('/report-management/my-reports');
      setReports(res.reports || []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="My Reports" subtitle={`${reports.length} report(s)`} />
      <View style={{ padding: 16 }}>
        <TouchableOpacity
          onPress={() => router.push('/reports/new')}
          style={{
            backgroundColor: colors.primary[600],
            padding: 14,
            borderRadius: 10,
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>+ New Report</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : reports.length === 0 ? (
          <EmptyState icon="📋" title="No reports" description="Report a lost, stolen, or found device" />
        ) : (
          reports.map((r) => (
            <TouchableOpacity
              key={r.id}
              onPress={() => router.push(`/reports/${r.id}`)}
              style={{
                backgroundColor: colors.white,
                padding: 16,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800], textTransform: 'capitalize' }}>{r.type} Report</Text>
                  {r.case_id && <Text style={{ fontSize: fontSize.sm, color: colors.gray[400] }}>Case: {r.case_id}</Text>}
                </View>
                <Badge label={r.status} color={statusColors[r.status]} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
