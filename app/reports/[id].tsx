import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { colors, statusColors, fontSize } from '../../src/constants/theme';
import { Report } from '../../src/types';

export default function ReportDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const res = await api.get<{ report: Report }>(`/report-management/${id}`);
      setReport(res.report);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Report not found');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (!report) return null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Report Details" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[800], textTransform: 'capitalize' }}>
                {report.type} Report
              </Text>
              <Badge label={report.status} color={statusColors[report.status]} size="md" />
            </View>
            <CardRow label="Case ID" value={report.case_id || 'N/A'} />
            <CardRow label="Type" value={report.type} />
            <CardRow label="Status" value={report.status} valueColor={statusColors[report.status]} />
            <CardRow label="Date" value={new Date(report.created_at).toLocaleDateString()} />
            {report.description ? (
              <View style={{ marginTop: 12 }}>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginBottom: 4 }}>Description</Text>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[700], lineHeight: 22 }}>{report.description}</Text>
              </View>
            ) : null}
          </View>
        </Card>

        <Button title="Back to Reports" onPress={() => router.back()} variant="outline" style={{ marginTop: 16 }} />
      </View>
    </ScrollView>
  );
}
