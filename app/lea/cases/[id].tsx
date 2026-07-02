import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../../src/api/client';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { Card, CardRow } from '../../../src/components/Card';
import { Badge } from '../../../src/components/Badge';
import { Button } from '../../../src/components/Button';
import { LoadingScreen } from '../../../src/components/LoadingScreen';
import { colors, statusColors, fontSize } from '../../../src/constants/theme';

export default function LEACaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchCase();
  }, [id]);

  const fetchCase = async () => {
    try {
      const res = await api.get<{ case: any }>(`/lea-portal/cases/${id}`);
      setCaseData(res.case);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Case not found');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    setUpdating(true);
    try {
      await api.put(`/lea-portal/cases/${id}/status`, { status: newStatus });
      Alert.alert('Updated', `Case status changed to ${newStatus}`);
      fetchCase();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (!caseData) return null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title={caseData.case_id || `Case Details`} />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[800] }}>{caseData.case_id}</Text>
              <Badge label={caseData.status} color={statusColors[caseData.status]} size="md" />
            </View>
            <CardRow label="Type" value={caseData.type} />
            <CardRow label="Status" value={caseData.status} valueColor={statusColors[caseData.status]} />
            <CardRow label="Reported" value={new Date(caseData.created_at).toLocaleDateString()} />
            {caseData.assigned_officer && <CardRow label="Officer" value={caseData.assigned_officer} />}
            {caseData.description ? (
              <View style={{ marginTop: 12 }}>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginBottom: 4 }}>Description</Text>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[700] }}>{caseData.description}</Text>
              </View>
            ) : null}
          </View>
        </Card>

        <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[700], marginTop: 20, marginBottom: 8 }}>
          Update Status
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {['open', 'investigating', 'resolved', 'closed'].map((s) => (
            <Button
              key={s}
              title={s}
              onPress={() => updateStatus(s)}
              loading={updating}
              variant={caseData.status === s ? 'primary' : 'outline'}
              style={{ flex: 1, minWidth: '45%' }}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
