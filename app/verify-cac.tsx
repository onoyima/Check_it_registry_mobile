import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useToast } from '../src/contexts/ToastContext';
import { ScreenHeader } from '../src/components';
import { spacing, fontSize, borderRadius, themeColors } from '../src/constants/theme';
import { useTheme } from '../src/contexts/ThemeContext';

export default function VerifyCACScreen() {
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [rcNumber, setRcNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showPayment, setShowPayment] = useState(false);

  const handleVerify = async () => {
    if (!rcNumber.trim()) {
      showToast('RC Number is required', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res: any = await api.post('/api/security/cac/verify', {
        rc_number: rcNumber.trim(),
        company_name: companyName.trim() || undefined,
      });
      setResult(res.data || res);
      showToast('Business verified successfully', 'success');
    } catch (e: any) {
      if (e?.message?.includes('payment') || e?.message?.includes('fee')) {
        setShowPayment(true);
      } else {
        showToast(e?.message || 'Verification failed', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <ScreenHeader title="Business Verified" onBack={() => router.back()} />
        <View style={{ padding: spacing[4], alignItems: 'center', marginTop: spacing[8] }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: themeColors.green + '20', justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name="checkmark-circle" size={44} color={themeColors.green} />
          </View>
          <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.gray[900], marginTop: spacing[4] }}>Company Verified</Text>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500], marginTop: spacing[1] }}>RC: {result.rc_number || rcNumber}</Text>
          {(result.company_name || result.companyName) && (
            <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], width: '100%', marginTop: spacing[6] }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing[2] }}>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>Company</Text>
                <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.gray[900] }}>{result.company_name || result.companyName}</Text>
              </View>
            </View>
          )}
          <TouchableOpacity onPress={() => setResult(null)} style={{ marginTop: spacing[6] }}>
            <Text style={{ color: colors.primary[600], fontSize: fontSize.base, fontWeight: '600' }}>Verify Another Business</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Business Verification" subtitle="CAC Verification" onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing[4] }}>
          <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[6] }}>
            <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary[600] + '20', justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="business-outline" size={32} color={colors.primary[600]} />
              </View>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[900], marginTop: spacing[3] }}>CAC Business Verification</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], textAlign: 'center', marginTop: spacing[1] }}>
                Verify your business with Corporate Affairs Commission
              </Text>
            </View>

            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>RC Number</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4] }}>
              <Ionicons name="document-text-outline" size={20} color={colors.gray[400]} />
              <TextInput
                style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                placeholder="e.g., RC 1234567"
                placeholderTextColor={colors.gray[400]}
                value={rcNumber}
                onChangeText={setRcNumber}
                autoCapitalize="characters"
              />
            </View>

            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Company Name (optional)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48 }}>
              <Ionicons name="business-outline" size={20} color={colors.gray[400]} />
              <TextInput
                style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                placeholder="For name matching"
                placeholderTextColor={colors.gray[400]}
                value={companyName}
                onChangeText={setCompanyName}
              />
            </View>

            {showPayment && (
              <View style={{ marginTop: spacing[4], padding: spacing[3], backgroundColor: colors.yellow[50], borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.yellow }}>
                <Text style={{ color: themeColors.yellow, fontSize: fontSize.sm }}>Payment required to proceed</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={showPayment ? () => router.push('/payment/checkout') : handleVerify}
              disabled={loading || !rcNumber.trim()}
              style={{
                backgroundColor: loading || !rcNumber.trim() ? colors.gray[300] : colors.primary[600],
                borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center',
                marginTop: spacing[6], flexDirection: 'row', gap: spacing[2],
              }}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark-done-outline" size={20} color="#fff" />}
              <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>
                {loading ? 'Verifying...' : showPayment ? 'Pay & Verify' : 'Verify Business'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
