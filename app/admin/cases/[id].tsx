import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../../src/api/client';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { Card, CardRow, Badge, Button } from '../../../src/components';
import { spacing, fontSize, borderRadius, statusColors } from '../../../src/constants/theme';
import { withProtectedRoute } from '../../../src/components/ProtectedRoute';

interface CaseData {
  report: {
    id: string;
    case_id: string;
    type: string;
    status: string;
    description: string;
    location: string;
    date_reported: string;
    date_occurred: string;
    device_id: string;
  };
  device: {
    id: string;
    brand: string;
    model: string;
    imei: string;
    serial_number: string;
  };
  reporter: {
    id: string;
    name: string;
    email: string;
  };
  lea: {
    id: string;
    name: string;
    email: string;
    badge_number: string;
  } | null;
  timeline: Array<{
    action: string;
    message: string;
    date: string;
    user_name: string;
  }>;
  admin_notes: string;
}

function AdminCaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();

  const [data, setData] = useState<CaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [editingNotes, setEditingNotes] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchCase = async () => {
    try {
      const res = await api.get<CaseData>(`/admin-dashboard/reports/${id}`);
      setData(res);
      setAdminNotes(res.admin_notes || '');
    } catch (err: any) {
      setError(err.message || 'Failed to load case');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchCase();
  }, [id]);

  const saveNotes = async () => {
    setSavingNotes(true);
    try {
      await api.put(`/admin-dashboard/reports/${id}`, { admin_notes: adminNotes });
      setEditingNotes(false);
      showToast('Notes saved', 'success');
    } catch {
      showToast('Failed to save notes', 'error');
    } finally {
      setSavingNotes(false);
    }
  };

  const updateStatus = async (status: string) => {
    setStatusUpdating(true);
    try {
      await api.put(`/admin-dashboard/reports/${id}`, { status });
      setData(prev => prev ? { ...prev, report: { ...prev.report, status } } : prev);
      showToast(`Status updated to ${status}`, 'success');
    } catch {
      showToast('Failed to update status', 'error');
    } finally {
      setStatusUpdating(false);
    }
  };

  const showToast = (msg: string, type: string) => {
    Alert.alert(type === 'error' ? 'Error' : 'Success', msg);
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
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Case Details</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.red[500]} />
          <Text style={{ fontSize: fontSize.md, color: colors.red[600], marginTop: spacing.md }}>{error || 'Case not found'}</Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
        </View>
      </View>
    );
  }

  const { report, device, reporter, lea, timeline } = data;
  const statusOptions = ['open', 'under_review', 'resolved', 'dismissed'];

  return (
    <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.lg, backgroundColor: colors.primary[600] }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff' }}>Case #{report.case_id || report.id}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Card style={{ marginBottom: spacing.md }}>
          <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], padding: spacing.lg, paddingBottom: 0 }}>
            Admin Notes
          </Text>
          {editingNotes ? (
            <View style={{ padding: spacing.lg }}>
              <TextInput
                style={{
                  borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.md,
                  padding: spacing.md, fontSize: fontSize.base, color: colors.gray[900],
                  minHeight: 80, textAlignVertical: 'top',
                }}
                value={adminNotes}
                onChangeText={setAdminNotes}
                multiline
                placeholder="Add notes..."
                placeholderTextColor={colors.gray[400]}
              />
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
                <TouchableOpacity onPress={() => setEditingNotes(false)} style={{ flex: 1, paddingVertical: 8, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center' }}>
                  <Text style={{ color: colors.gray[700] }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={saveNotes} disabled={savingNotes} style={{ flex: 1, paddingVertical: 8, borderRadius: borderRadius.md, backgroundColor: colors.primary[600], alignItems: 'center' }}>
                  {savingNotes ? <ActivityIndicator color="#fff" size="small" /> : <Text style={{ color: '#fff', fontWeight: '600' }}>Save</Text>}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={{ padding: spacing.lg }}>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[600] }}>{adminNotes || 'No notes yet'}</Text>
              <TouchableOpacity onPress={() => setEditingNotes(true)} style={{ marginTop: spacing.sm }}>
                <Text style={{ fontSize: fontSize.sm, color: colors.primary[600], fontWeight: '600' }}>Edit Notes</Text>
              </TouchableOpacity>
            </View>
          )}
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <View style={{ padding: spacing.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
              <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>Report Details</Text>
              <Badge variant={report.status === 'resolved' ? 'success' : report.status === 'open' ? 'info' : 'warning'}>{report.status}</Badge>
            </View>
            <CardRow label="Type" value={report.type} />
            <CardRow label="Reported" value={new Date(report.date_reported).toLocaleDateString()} />
            {report.date_occurred && <CardRow label="Occurred" value={new Date(report.date_occurred).toLocaleDateString()} />}
            {report.location && <CardRow label="Location" value={report.location} />}
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[600], marginTop: spacing.md }}>{report.description}</Text>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs }}>
            {statusOptions.map(s => (
              <TouchableOpacity
                key={s}
                onPress={() => updateStatus(s)}
                disabled={statusUpdating || report.status === s}
                style={{
                  paddingVertical: 6, paddingHorizontal: 12, borderRadius: borderRadius.md,
                  backgroundColor: report.status === s ? colors.primary[600] : colors.gray[100],
                }}
              >
                <Text style={{ fontSize: fontSize.xs, color: report.status === s ? '#fff' : colors.gray[600], textTransform: 'capitalize' }}>
                  {s.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], padding: spacing.lg, paddingBottom: 0 }}>Timeline</Text>
          {timeline && timeline.length > 0 ? (
            <View style={{ padding: spacing.lg }}>
              {timeline.map((t, i) => (
                <View key={i} style={{ flexDirection: 'row', marginBottom: spacing.md }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary[600], marginTop: 6, marginRight: spacing.md }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[900] }}>{t.action}</Text>
                    <Text style={{ fontSize: fontSize.sm, color: colors.gray[600] }}>{t.message}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginTop: 2 }}>
                      {t.user_name} · {new Date(t.date).toLocaleString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], padding: spacing.lg }}>No timeline entries</Text>
          )}
        </Card>

        {device && (
          <Card style={{ marginBottom: spacing.md }}>
            <View style={{ padding: spacing.lg }}>
              <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], marginBottom: spacing.md }}>Device</Text>
              <CardRow label="Brand/Model" value={`${device.brand} ${device.model}`} />
              <CardRow label="IMEI" value={device.imei || 'N/A'} />
              <CardRow label="Serial" value={device.serial_number || 'N/A'} />
            </View>
          </Card>
        )}

        {reporter && (
          <Card style={{ marginBottom: spacing.md }}>
            <View style={{ padding: spacing.lg }}>
              <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], marginBottom: spacing.md }}>Reporter</Text>
              <CardRow label="Name" value={reporter.name || 'N/A'} />
              <CardRow label="Email" value={reporter.email || 'N/A'} />
            </View>
          </Card>
        )}

        {lea && (
          <Card style={{ marginBottom: spacing.xl }}>
            <View style={{ padding: spacing.lg }}>
              <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900], marginBottom: spacing.md }}>Assigned Officer</Text>
              <CardRow label="Name" value={lea.name || 'N/A'} />
              <CardRow label="Badge" value={lea.badge_number || 'N/A'} />
              <CardRow label="Email" value={lea.email || 'N/A'} />
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

export default withProtectedRoute(AdminCaseDetailsScreen, ['admin']);
