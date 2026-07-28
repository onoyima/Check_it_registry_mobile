import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../../src/api/client';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Card, CardRow, Badge, Button } from '../../../src/components';
import { spacing, fontSize, borderRadius, statusColors } from '../../../src/constants/theme';
import { withProtectedRoute } from '../../../src/components/ProtectedRoute';

interface LeaDeviceData {
  device: {
    id: string;
    brand: string;
    model: string;
    imei: string;
    serial_number: string;
    status: string;
    owner_name: string;
    owner_email: string;
    region: string;
  };
  reports: Array<{
    id: string;
    case_id: string;
    type: string;
    status: string;
    reporter_name: string;
    date_reported: string;
  }>;
  transfers: Array<{
    id: string;
    status: string;
    date: string;
  }>;
  activity_logs: Array<{
    action: string;
    user_name: string;
    date: string;
  }>;
}

function LEADeviceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();

  const [data, setData] = useState<LeaDeviceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) fetchDevice();
  }, [id]);

  const fetchDevice = async () => {
    try {
      const res = await api.get<LeaDeviceData>(`/lea-portal/devices/${id}`);
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load device');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.lg, backgroundColor: colors.primary[600] }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Device Details</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.red[500]} />
          <Text style={{ fontSize: fontSize.md, color: colors.red[600], marginTop: spacing.md }}>{error || 'Device not found'}</Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
        </View>
      </View>
    );
  }

  const { device, reports, transfers, activity_logs } = data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.lg, backgroundColor: colors.primary[600] }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff' }}>LEA Device Details</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push(`/lea/audit?resource=device_${id}`)}
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: spacing.sm, borderRadius: borderRadius.md }}
        >
          <Ionicons name="document-text-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Card style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.lg }}>
            <View style={{
              width: 48, height: 48, borderRadius: 24,
              backgroundColor: colors.primary[50],
              justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
            }}>
              <Ionicons name="phone-portrait-outline" size={24} color={colors.primary[600]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[900] }}>
                {device.brand} {device.model}
              </Text>
              <Badge variant={device.status === 'stolen' ? 'error' : device.status === 'lost' ? 'warning' : 'success'}>
                {device.status}
              </Badge>
            </View>
          </View>
          <View style={{ padding: spacing.lg, paddingTop: 0 }}>
            <CardRow label="Device ID" value={device.id} />
            <CardRow label="IMEI" value={device.imei || 'N/A'} />
            <CardRow label="Serial" value={device.serial_number || 'N/A'} />
            <CardRow label="Owner" value={device.owner_name || 'N/A'} />
            <CardRow label="Email" value={device.owner_email || 'N/A'} />
            {device.region && <CardRow label="Region" value={device.region} />}
          </View>
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], padding: spacing.lg, paddingBottom: 0 }}>
            Associated Reports ({reports.length})
          </Text>
          {reports.length > 0 ? (
            <View style={{ padding: spacing.lg }}>
              {reports.map(r => (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => router.push(`/lea/cases/${r.id}`)}
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[900] }}>
                      {r.case_id || r.id}
                    </Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>
                      {r.type} · {r.reporter_name} · {new Date(r.date_reported).toLocaleDateString()}
                    </Text>
                  </View>
                  <Badge variant={r.status === 'resolved' ? 'success' : r.status === 'open' ? 'info' : 'warning'}>
                    {r.status}
                  </Badge>
                  <Ionicons name="chevron-forward" size={16} color={colors.gray[400]} style={{ marginLeft: spacing.sm }} />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], padding: spacing.lg }}>No associated reports</Text>
          )}
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], padding: spacing.lg, paddingBottom: 0 }}>
            Transfer History ({transfers.length})
          </Text>
          {transfers.length > 0 ? (
            <View style={{ padding: spacing.lg }}>
              {transfers.map(t => (
                <View key={t.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[700] }}>{t.id}</Text>
                  <Badge variant={t.status === 'completed' ? 'success' : 'warning'}>{t.status}</Badge>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], padding: spacing.lg }}>No transfers</Text>
          )}
        </Card>

        <Card style={{ marginBottom: spacing.xl }}>
          <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], padding: spacing.lg, paddingBottom: 0 }}>
            Recent Activity ({activity_logs.length})
          </Text>
          {activity_logs.length > 0 ? (
            <View style={{ padding: spacing.lg }}>
              {activity_logs.slice(0, 10).map((a, i) => (
                <View key={i} style={{ flexDirection: 'row', marginBottom: spacing.md }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary[600], marginTop: 6, marginRight: spacing.md }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[900] }}>{a.action}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginTop: 2 }}>
                      {a.user_name} · {new Date(a.date).toLocaleString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], padding: spacing.lg }}>No activity logs</Text>
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

export default withProtectedRoute(LEADeviceDetailsScreen, ['lea']);
