import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../../src/api/client';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { Card, CardRow } from '../../../src/components/Card';
import { Button } from '../../../src/components/Button';
import { statusColors, fontSize, spacing } from '../../../src/constants/theme';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../../src/components/ProtectedRoute';

function AdminReportDetailScreen() {
  const { colors, isDark } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const res = await api.get<{ report: any }>(`/admin-dashboard/reports/${id}`);
      setReport(res.report);
    } catch (err: any) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color={colors.primary[600]} style={{ flex: 1, justifyContent: 'center' }} />;
  if (!report) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
      <Text style={{ fontSize: fontSize.lg, color: colors.gray[500] }}>Report not found</Text>
      <Button title="Go Back" onPress={() => router.back()} variant="outline" style={{ marginTop: spacing.lg }} />
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title={`${report.type} Report`} subtitle={`Case: ${report.case_id || 'N/A'}`} />
      <View style={{ padding: spacing.lg }}>
        <Card style={{ marginBottom: spacing.lg }}>
          <CardRow label="Type" value={report.type} />
          <CardRow label="Status" value={report.status} valueColor={statusColors[report.status]} />
          {report.case_id && <CardRow label="Case ID" value={report.case_id} />}
          {report.reported_at && <CardRow label="Reported At" value={new Date(report.reported_at).toLocaleDateString()} />}
        </Card>
        <Button title="Back to List" onPress={() => router.back()} variant="outline" />
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminReportDetailScreen, ['admin']);
