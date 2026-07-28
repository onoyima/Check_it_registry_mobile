import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useToast } from '../../src/contexts/ToastContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function BusinessVerificationScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { showToast } = useToast();

  const [rcNumber, setRcNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleVerify = async () => {
    if (!rcNumber.trim()) {
      showToast('RC number is required', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<any>('/security/verify-cac', {
        rc_number: rcNumber.trim(),
        company_name: companyName.trim() || undefined,
      });
      setResult(res);
      showToast('Business verified successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
          backgroundColor: colors.primary[600],
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>
            Business Verification
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, alignItems: 'center', paddingTop: spacing['3xl'] }}>
          <View style={{
            width: 72, height: 72, borderRadius: 36,
            backgroundColor: colors.primary[50],
            justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg,
          }}>
            <Ionicons name="checkmark-circle" size={40} color={colors.primary[600]} />
          </View>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[900], marginBottom: spacing.sm }}>
            Business Verified
          </Text>
          <Card style={{ width: '100%', marginTop: spacing.lg }}>
            <View style={{ padding: spacing.lg }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md }}>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>RC Number</Text>
                <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>
                  {result.rc_number || rcNumber}
                </Text>
              </View>
              {result.company_name && (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md }}>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Company Name</Text>
                  <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>
                    {result.company_name}
                  </Text>
                </View>
              )}
              {result.status && (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Status</Text>
                  <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.primary[600] }}>
                    {result.status}
                  </Text>
                </View>
              )}
            </View>
          </Card>

          <TouchableOpacity
            onPress={() => { setResult(null); setRcNumber(''); setCompanyName(''); }}
            style={{
              marginTop: spacing.xl, paddingVertical: 14, paddingHorizontal: 32,
              borderRadius: borderRadius.lg, borderWidth: 1,
              borderColor: colors.gray[300], alignItems: 'center',
            }}
          >
            <Text style={{ color: colors.gray[700], fontWeight: '600' }}>Verify Another Business</Text>
          </TouchableOpacity>
        </ScrollView>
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
        <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>
          Business Verification
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Card>
          <View style={{ padding: spacing.lg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg }}>
              <View style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: colors.primary[50],
                justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
              }}>
                <Ionicons name="business-outline" size={20} color={colors.primary[600]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>
                  Verify with CAC
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>
                  Corporate Affairs Commission
                </Text>
              </View>
            </View>

            <Text style={{ fontSize: fontSize.sm, color: colors.gray[600], marginBottom: 4 }}>
              RC Number *
            </Text>
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1, borderColor: colors.gray[300],
              borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, height: 48, marginBottom: spacing.md,
            }}>
              <Ionicons name="key-outline" size={18} color={colors.gray[400]} style={{ marginRight: spacing.sm }} />
              <TextInput
                style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[900] }}
                value={rcNumber}
                onChangeText={setRcNumber}
                placeholder="Enter RC number"
                placeholderTextColor={colors.gray[400]}
              />
            </View>

            <Text style={{ fontSize: fontSize.sm, color: colors.gray[600], marginBottom: 4 }}>
              Company Name (optional)
            </Text>
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1, borderColor: colors.gray[300],
              borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, height: 48, marginBottom: spacing.xl,
            }}>
              <Ionicons name="business-outline" size={18} color={colors.gray[400]} style={{ marginRight: spacing.sm }} />
              <TextInput
                style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[900] }}
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="Enter company name"
                placeholderTextColor={colors.gray[400]}
              />
            </View>

            <TouchableOpacity
              onPress={handleVerify}
              disabled={loading || !rcNumber.trim()}
              style={{
                paddingVertical: 14, borderRadius: borderRadius.lg,
                backgroundColor: (!loading && rcNumber.trim()) ? colors.primary[600] : colors.gray[300],
                alignItems: 'center',
              }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: fontSize.md }}>Verify Business</Text>
              )}
            </TouchableOpacity>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(BusinessVerificationScreen, ['business']);
