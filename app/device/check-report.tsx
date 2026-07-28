import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Linking
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Card, CardRow, Badge } from '../../src/components';
import { spacing, fontSize, borderRadius, statusColors } from '../../src/constants/theme';

interface CheckRecord {
  check: {
    id: string;
    device_imei: string;
    risk_score: number;
    ip_address: string;
    mac_address: string;
    user_agent: string;
    screen_resolution: string;
    timezone: string;
    language: string;
    platform: string;
    browser_fingerprint: string;
    canvas_fingerprint: string;
    webgl_fingerprint: string;
    created_at: string;
  };
  checker: {
    id: string;
    name: string;
    email: string;
    is_identified: boolean;
  } | null;
  device: {
    id: string;
    brand: string;
    model: string;
    imei: string;
    serial_number: string;
    status: string;
  } | null;
}

export default function DeviceCheckReportScreen() {
  const { id: paramId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();

  const [checkId, setCheckId] = useState(paramId || '');
  const [record, setRecord] = useState<CheckRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReport = async (id?: string) => {
    const targetId = id || checkId.trim();
    if (!targetId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<CheckRecord>(`/device-checks/${targetId}`);
      setRecord(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load check report');
    } finally {
      setLoading(false);
    }
  };

  useState(() => {
    if (paramId) loadReport(paramId);
  });

  const riskLabel = (score: number) => {
    if (score < 30) return { text: 'Low Risk', color: colors.primary[600] };
    if (score < 70) return { text: 'Medium Risk', color: colors.yellow[600] };
    return { text: 'High Risk', color: colors.red[600] };
  };

  if (!record && !loading && !error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
          backgroundColor: colors.primary[600],
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>
            Device Check Report
          </Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
          <Ionicons name="search-outline" size={48} color={colors.gray[300]} />
          <Text style={{ fontSize: fontSize.lg, color: colors.gray[500], marginTop: spacing.lg, marginBottom: spacing.xl }}>
            Enter a Check ID to view the report
          </Text>
          <View style={{
            flexDirection: 'row', alignItems: 'center', width: '100%',
            borderWidth: 1, borderColor: colors.gray[300],
            borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, height: 48,
          }}>
            <TextInput
              style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[900] }}
              value={checkId}
              onChangeText={setCheckId}
              placeholder="Enter Check ID"
              placeholderTextColor={colors.gray[400]}
            />
          </View>
          <TouchableOpacity
            onPress={() => loadReport()}
            disabled={!checkId.trim()}
            style={{
              marginTop: spacing.md, paddingVertical: 12, paddingHorizontal: 32,
              borderRadius: borderRadius.lg,
              backgroundColor: checkId.trim() ? colors.primary[600] : colors.gray[300],
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '600' }}>Load Report</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
        <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing.md }}>Loading check report...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
          backgroundColor: colors.primary[600],
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Device Check Report</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.red[500]} />
          <Text style={{ fontSize: fontSize.md, color: colors.red[600], marginTop: spacing.md, textAlign: 'center' }}>{error}</Text>
          <TouchableOpacity
            onPress={() => { setError(null); setRecord(null); }}
            style={{ marginTop: spacing.lg, paddingVertical: 10, paddingHorizontal: 24, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.gray[300] }}
          >
            <Text style={{ color: colors.gray[700] }}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const risk = riskLabel(record!.check.risk_score);
  const locUrl = record!.check.ip_address
    ? `https://www.google.com/maps/search/?api=1&query=${record!.check.ip_address}`
    : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{
        flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
        backgroundColor: colors.primary[600],
      }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Device Check Report</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        {record!.device && (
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
                <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>
                  {record!.device.brand} {record!.device.model}
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>
                  IMEI: {record!.device.imei}
                </Text>
              </View>
              <Badge variant={record!.device.status === 'stolen' ? 'error' : record!.device.status === 'lost' ? 'warning' : 'success'}>
                {record!.device.status}
              </Badge>
            </View>
          </Card>
        )}

        <Card style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', padding: spacing.lg, gap: spacing.lg }}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <View style={{
                width: 64, height: 64, borderRadius: 32,
                borderWidth: 4, borderColor: risk.color,
                justifyContent: 'center', alignItems: 'center',
              }}>
                <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: risk.color }}>
                  {record!.check.risk_score}
                </Text>
              </View>
              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: risk.color, marginTop: spacing.sm }}>
                {risk.text}
              </Text>
              <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginTop: 2 }}>
                {new Date(record!.check.created_at).toLocaleString()}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[900], marginBottom: spacing.xs }}>
                IP Address
              </Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[600] }}>{record!.check.ip_address || 'N/A'}</Text>
              {locUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(locUrl)} style={{ marginTop: spacing.xs }}>
                  <Text style={{ fontSize: fontSize.xs, color: colors.primary[600] }}>Open in Maps</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <Text style={{
            fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900],
            padding: spacing.lg, paddingBottom: 0,
          }}>
            Check Details
          </Text>
          <View style={{ padding: spacing.lg }}>
            <CardRow label="IP Address" value={record!.check.ip_address || 'N/A'} />
            <CardRow label="MAC Address" value={record!.check.mac_address || 'N/A'} />
            <CardRow label="User Agent" value={record!.check.user_agent || 'N/A'} />
            <CardRow label="Screen" value={record!.check.screen_resolution || 'N/A'} />
            <CardRow label="Timezone" value={record!.check.timezone || 'N/A'} />
            <CardRow label="Language" value={record!.check.language || 'N/A'} />
            <CardRow label="Platform" value={record!.check.platform || 'N/A'} />
            <CardRow label="Canvas FP" value={record!.check.canvas_fingerprint || 'N/A'} />
            <CardRow label="WebGL FP" value={record!.check.webgl_fingerprint || 'N/A'} />
          </View>
        </Card>

        {record!.checker && (
          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={{
              fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900],
              padding: spacing.lg, paddingBottom: 0,
            }}>
              Checker Info
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.lg }}>
              <View style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: colors.gray[200], justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
              }}>
                <Ionicons name="person" size={18} color={colors.gray[500]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>
                  {record!.checker.name || 'Public'}
                </Text>
                {record!.checker.email && (
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{record!.checker.email}</Text>
                )}
              </View>
              <Badge variant={record!.checker.is_identified ? 'success' : 'info'}>
                {record!.checker.is_identified ? 'Identified' : 'Public'}
              </Badge>
            </View>
          </Card>
        )}

        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TouchableOpacity
            onPress={() => router.push(`/reports/new?deviceId=${record!.device?.id || ''}`)}
            style={{
              flex: 1, paddingVertical: 12, borderRadius: borderRadius.lg,
              borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center',
            }}
          >
            <Text style={{ color: colors.gray[700], fontWeight: '600', fontSize: fontSize.sm }}>Report Incident</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push(`/device/${record!.device?.id || ''}`)}
            style={{
              flex: 1, paddingVertical: 12, borderRadius: borderRadius.lg,
              backgroundColor: colors.primary[600], alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.sm }}>View Device</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
