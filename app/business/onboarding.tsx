import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

interface FeeInfo {
  onboarding_fee: number;
  commission_percent: number;
}

function BusinessOnboardingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { showToast } = useToast();
  const { user } = useAuth();

  const [form, setForm] = useState<Record<string, string>>({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    device_brand: '',
    device_model: '',
    device_imei: '',
  });
  const [loading, setLoading] = useState(false);
  const [feeInfo, setFeeInfo] = useState<FeeInfo | null>(null);
  const [loadingFee, setLoadingFee] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    loadFees();
  }, []);

  const loadFees = async () => {
    try {
      setLoadingFee(true);
      const [feeRes, commRes] = await Promise.all([
        api.get<{ value: number }>('/revenue-admin/fees/business_onboarding_fee'),
        api.get<{ value: number }>('/revenue-admin/fees/business_onboarding_commission_percent'),
      ]);
      setFeeInfo({
        onboarding_fee: feeRes.value || 5000,
        commission_percent: commRes.value || 30,
      });
    } catch {
      setFeeInfo({ onboarding_fee: 5000, commission_percent: 30 });
    } finally {
      setLoadingFee(false);
    }
  };

  const updateField = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.customer_name.trim()) {
      showToast('Customer name is required', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<any>('/business/onboard', form);
      if (res.requiresPayment) {
        showToast('Payment required. Opening payment...', 'info');
      }
      setCompleted(true);
      showToast('Customer onboarded successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to onboard customer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const commission = feeInfo
    ? Math.round((feeInfo.onboarding_fee * feeInfo.commission_percent) / 100)
    : 0;

  if (completed) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{ padding: spacing.lg, flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{
            width: 72, height: 72, borderRadius: 36,
            backgroundColor: colors.primary[50],
            justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg,
          }}>
            <Ionicons name="checkmark-circle" size={40} color={colors.primary[600]} />
          </View>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[900], marginBottom: spacing.sm }}>
            Customer Onboarded!
          </Text>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500], textAlign: 'center', marginBottom: spacing.xl }}>
            Commission earned: ₦{commission.toLocaleString()}
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <TouchableOpacity
              onPress={() => {
                setCompleted(false);
                setForm({
                  customer_name: '', customer_email: '', customer_phone: '',
                  device_brand: '', device_model: '', device_imei: '',
                });
              }}
              style={{
                flex: 1, paddingVertical: 14, borderRadius: borderRadius.lg,
                borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center',
              }}
            >
              <Text style={{ color: colors.gray[700], fontWeight: '600' }}>Onboard Another</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.replace('/business')}
              style={{
                flex: 1, paddingVertical: 14, borderRadius: borderRadius.lg,
                backgroundColor: colors.primary[600], alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '600' }}>Dashboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{
        flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
        backgroundColor: colors.primary[600],
      }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff' }}>Onboard Customer</Text>
          <Text style={{ fontSize: fontSize.sm, color: colors.primary[100] }}>Register a customer and their device</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.lg }}>
        {!loadingFee && feeInfo && (
          <Card style={{ marginBottom: spacing.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: spacing.md }}>
              <View>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Onboarding Fee</Text>
                <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900] }}>
                  ₦{feeInfo.onboarding_fee.toLocaleString()}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Your Commission</Text>
                <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.primary[600] }}>
                  {feeInfo.commission_percent}%
                </Text>
              </View>
            </View>
          </Card>
        )}

        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={{
            fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900],
            padding: spacing.lg, paddingBottom: 0,
          }}>
            Customer Details
          </Text>

          {[
            { key: 'customer_name', label: 'Full Name', icon: 'person-outline', required: true, keyboard: 'default' as const },
            { key: 'customer_email', label: 'Email', icon: 'mail-outline', keyboard: 'email-address' as const },
            { key: 'customer_phone', label: 'Phone', icon: 'call-outline', keyboard: 'phone-pad' as const },
          ].map(field => (
            <View key={field.key} style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[600], marginBottom: 4 }}>
                {field.label}{field.required && ' *'}
              </Text>
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                borderWidth: 1, borderColor: colors.gray[300],
                borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, height: 48,
              }}>
                <Ionicons name={field.icon as any} size={18} color={colors.gray[400]} style={{ marginRight: spacing.sm }} />
                <TextInput
                  style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[900] }}
                  value={form[field.key]}
                  onChangeText={v => updateField(field.key, v)}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  placeholderTextColor={colors.gray[400]}
                  keyboardType={field.keyboard}
                />
              </View>
            </View>
          ))}
        </Card>

        <Card style={{ marginBottom: spacing.xl }}>
          <Text style={{
            fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900],
            padding: spacing.lg, paddingBottom: 0,
          }}>
            Device Information
          </Text>

          {[
            { key: 'device_brand', label: 'Brand', icon: 'hardware-chip-outline', keyboard: 'default' as const },
            { key: 'device_model', label: 'Model', icon: 'phone-portrait-outline', keyboard: 'default' as const },
            { key: 'device_imei', label: 'IMEI (15 digits)', icon: 'keypad-outline', keyboard: 'number-pad' as const },
          ].map(field => (
            <View key={field.key} style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[600], marginBottom: 4 }}>
                {field.label}
              </Text>
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                borderWidth: 1, borderColor: colors.gray[300],
                borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, height: 48,
              }}>
                <Ionicons name={field.icon as any} size={18} color={colors.gray[400]} style={{ marginRight: spacing.sm }} />
                <TextInput
                  style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[900] }}
                  value={form[field.key]}
                  onChangeText={v => {
                    if (field.key === 'device_imei') {
                      updateField(field.key, v.replace(/[^0-9]/g, '').slice(0, 15));
                    } else {
                      updateField(field.key, v);
                    }
                  }}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  placeholderTextColor={colors.gray[400]}
                  keyboardType={field.keyboard}
                  maxLength={field.key === 'device_imei' ? 15 : undefined}
                />
              </View>
            </View>
          ))}
        </Card>

        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              flex: 1, paddingVertical: 14, borderRadius: borderRadius.lg,
              borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center',
            }}
          >
            <Text style={{ color: colors.gray[700], fontWeight: '600', fontSize: fontSize.md }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !form.customer_name.trim()}
            style={{
              flex: 2, paddingVertical: 14, borderRadius: borderRadius.lg,
              backgroundColor: (!loading && form.customer_name.trim()) ? colors.primary[600] : colors.gray[300],
              alignItems: 'center',
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: fontSize.md }}>Onboard Customer</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(BusinessOnboardingScreen, ['business']);
