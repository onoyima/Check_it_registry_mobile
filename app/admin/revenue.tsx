import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { LoadingScreen } from '../../src/components';
import { useToast } from '../../src/contexts/ToastContext';
import { spacing, fontSize, borderRadius, themeColors } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

interface FeeConfig {
  setting_key: string;
  setting_value: string;
}

const FEE_LABELS: Record<string, string> = {
  nin_verification_fee: 'NIN Verification',
  report_verification_fee: 'Report Verification',
  device_check_fee: 'Device Check',
  business_verification_fee: 'Business (CAC)',
  marketplace_commission_percent: 'Marketplace Commission %',
  device_recovery_fee: 'Device Recovery',
};

const PROVIDERS = ['prembly', 'dojah', 'verifyng', 'smileid'];

function AdminRevenueScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [fees, setFees] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [currentProvider, setCurrentProvider] = useState('prembly');
  const [summary, setSummary] = useState<{ total_revenue: number; total_transactions: number } | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [feeData, provData, summData, txData] = await Promise.all([
        api.get<{ fees: FeeConfig[] }>('/revenue-admin/fees'),
        api.get<{ provider: string }>('/revenue-admin/provider'),
        api.get<{ total_revenue: number; total_transactions: number }>('/revenue-admin/summary'),
        api.get<{ transactions: any[] }>('/revenue-admin/transactions?page=1&limit=5'),
      ]);
      const feeMap: Record<string, string> = {};
      (feeData.fees || feeData || []).forEach((f: FeeConfig) => { feeMap[f.setting_key] = f.setting_value; });
      setFees(feeMap);
      setCurrentProvider(provData?.provider || 'prembly');
      setSummary(summData);
      setTransactions(txData?.transactions || []);
    } catch { showToast('Failed to load revenue data', 'error'); }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchData().finally(() => { setLoading(false); setRefreshing(false); }); }, [fetchData]));

  const onRefresh = () => { setRefreshing(true); fetchData().finally(() => setRefreshing(false)); };

  const saveFee = async (key: string) => {
    try {
      const amount = parseFloat(editValue);
      if (isNaN(amount) || amount < 0) throw new Error('Invalid amount');
      if (key === 'marketplace_commission_percent' && amount > 100) throw new Error('Max 100%');
      await api.put(`/revenue-admin/fees/${key}`, {
        fee_type: key.replace('_fee', '').replace('_percent', ''),
        amount,
        currency: key === 'marketplace_commission_percent' ? undefined : 'NGN',
      });
      setFees(prev => ({ ...prev, [key]: String(amount) }));
      setEditingKey(null);
      showToast('Fee updated', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Save failed', 'error');
    }
  };

  const changeProvider = async (provider: string) => {
    try {
      await api.put('/revenue-admin/provider', { provider });
      setCurrentProvider(provider);
      showToast(`Provider changed to ${provider}`, 'success');
    } catch { showToast('Failed to update provider', 'error'); }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff' }}>Revenue Settings</Text>
          </View>
          <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1] }}>Manage fees and providers</Text>
        </View>

        <View style={{ padding: spacing[4] }}>
          {summary && (
            <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], marginBottom: spacing[4], flexDirection: 'row' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Total Revenue</Text>
                <Text style={{ fontSize: fontSize['3xl'], fontWeight: '700', color: colors.primary[600] }}>
                  NGN {Number(summary.total_revenue || 0).toLocaleString()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Transactions</Text>
                <Text style={{ fontSize: fontSize['3xl'], fontWeight: '700', color: colors.gray[900] }}>
                  {summary.total_transactions || 0}
                </Text>
              </View>
            </View>
          )}

          <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginBottom: spacing[3] }}>Fees</Text>
          <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, overflow: 'hidden' }}>
            {Object.entries(FEE_LABELS).map(([key, label], idx) => (
              <View key={key} style={{ padding: spacing[4], borderBottomWidth: idx < Object.keys(FEE_LABELS).length - 1 ? 1 : 0, borderBottomColor: colors.gray[100] }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: fontSize.base, color: colors.gray[700], flex: 1 }}>{label}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                    {editingKey === key ? (
                      <>
                        <TextInput
                          style={{ borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.md, paddingHorizontal: spacing[3], height: 36, width: 90, fontSize: fontSize.base, color: colors.gray[900] }}
                          value={editValue}
                          onChangeText={setEditValue}
                          keyboardType="decimal-pad"
                        />
                        <TouchableOpacity onPress={() => saveFee(key)}>
                          <Ionicons name="checkmark-circle" size={22} color={themeColors.green} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setEditingKey(null)}>
                          <Ionicons name="close-circle" size={22} color={colors.gray[400]} />
                        </TouchableOpacity>
                      </>
                    ) : (
                      <>
                        <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[900] }}>
                          {key === 'marketplace_commission_percent' ? `${fees[key] || '0'}%` : `NGN ${Number(fees[key] || 0).toLocaleString()}`}
                        </Text>
                        <TouchableOpacity onPress={() => { setEditingKey(key); setEditValue(fees[key] || '0'); }}>
                          <Ionicons name="pencil" size={18} color={colors.gray[400]} />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>

          <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginTop: spacing[6], marginBottom: spacing[3] }}>Verification Provider</Text>
          <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
            {PROVIDERS.map(p => (
              <TouchableOpacity
                key={p}
                onPress={() => changeProvider(p)}
                style={{
                  paddingVertical: spacing[2], paddingHorizontal: spacing[4],
                  borderRadius: borderRadius.lg,
                  backgroundColor: currentProvider === p ? colors.primary[600] : colors.gray[100],
                }}
              >
                <Text style={{ color: currentProvider === p ? '#fff' : colors.gray[600], fontWeight: '600', textTransform: 'capitalize' }}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {transactions.length > 0 && (
            <>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginTop: spacing[6], marginBottom: spacing[3] }}>Recent Transactions</Text>
              <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, overflow: 'hidden' }}>
                {transactions.map((tx: any, idx: number) => (
                  <View key={tx.id} style={{ padding: spacing[4], borderBottomWidth: idx < transactions.length - 1 ? 1 : 0, borderBottomColor: colors.gray[100], flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View>
                      <Text style={{ fontSize: fontSize.base, color: colors.gray[900], fontWeight: '500' }}>{tx.fee_type || tx.type || 'Transaction'}</Text>
                      <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>{tx.created_at ? new Date(tx.created_at).toLocaleDateString() : ''}</Text>
                    </View>
                    <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: themeColors.green }}>NGN {Number(tx.amount || 0).toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(AdminRevenueScreen, ['admin']);
