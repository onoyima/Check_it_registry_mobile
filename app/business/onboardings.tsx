import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Card, EmptyState } from '../../src/components';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

interface Onboarding {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  device_brand: string;
  device_model: string;
  device_imei: string;
  fee: number;
  commission: number;
  status: string;
  created_at: string;
}

interface OnboardingStats {
  total_onboardings: number;
  total_commission: number;
  total_fees: number;
}

function BusinessOnboardingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [onboardings, setOnboardings] = useState<Onboarding[]>([]);
  const [stats, setStats] = useState<OnboardingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async (p = page, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      const [listRes, statsRes] = await Promise.all([
        api.get<{ data: Onboarding[]; total_pages: number }>(`/business/onboardings?page=${p}&limit=20`),
        api.get<{ data: OnboardingStats }>('/business/onboarding-stats'),
      ]);
      setOnboardings(listRes.data || []);
      setTotalPages(listRes.total_pages || 1);
      setStats(statsRes.data || null);
    } catch {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => {
    fetchData(1, false);
    setPage(1);
  }, []));

  const statusIcon = (s: string) => {
    if (s === 'completed' || s === 'active') return 'checkmark-circle';
    if (s === 'failed' || s === 'cancelled') return 'close-circle';
    return 'time';
  };

  const statusColor = (s: string) => {
    if (s === 'completed' || s === 'active') return colors.primary[600];
    if (s === 'failed' || s === 'cancelled') return colors.red[600];
    return colors.yellow[600];
  };

  const statCards = stats ? [
    { label: 'Total Onboarded', value: stats.total_onboardings, icon: 'people-outline' },
    { label: 'Fees Collected', value: `₦${stats.total_fees.toLocaleString()}`, icon: 'wallet-outline' },
    { label: 'Your Commission', value: `₦${stats.total_commission.toLocaleString()}`, icon: 'trending-up-outline' },
  ] : [];

  const renderItem = ({ item }: { item: Onboarding }) => (
    <Card style={{ marginHorizontal: spacing.lg, marginBottom: spacing.sm }}>
      <View style={{ padding: spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[900] }}>
              {item.customer_name}
            </Text>
            {item.customer_email ? (
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: 2 }}>{item.customer_email}</Text>
            ) : null}
            {item.customer_phone ? (
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{item.customer_phone}</Text>
            ) : null}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name={statusIcon(item.status)} size={14} color={statusColor(item.status)} />
              <Text style={{ fontSize: fontSize.xs, color: statusColor(item.status), marginLeft: 4, textTransform: 'capitalize' }}>
                {item.status}
              </Text>
            </View>
          </View>
        </View>

        {(item.device_brand || item.device_model) ? (
          <View style={{
            flexDirection: 'row', alignItems: 'center', marginTop: spacing.md,
            padding: spacing.sm, backgroundColor: colors.gray[50], borderRadius: borderRadius.md,
          }}>
            <Ionicons name="hardware-chip-outline" size={14} color={colors.gray[400]} />
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[700], marginLeft: 6 }}>
              {item.device_brand} {item.device_model}
            </Text>
            {item.device_imei ? (
              <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginLeft: 'auto' }}>
                {item.device_imei}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.gray[100], paddingTop: spacing.md }}>
          <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>
            Fee: ₦{(item.fee || 0).toLocaleString()}
          </Text>
          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.primary[600] }}>
            Commission: ₦{(item.commission || 0).toLocaleString()}
          </Text>
        </View>

        <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginTop: spacing.xs }}>
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{
        flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
        backgroundColor: colors.primary[600],
      }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.md }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff' }}>Customer Onboardings</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/business/onboarding')}
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: spacing.sm, borderRadius: borderRadius.md }}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {stats && (
        <View style={{ flexDirection: 'row', padding: spacing.lg, paddingBottom: 0, gap: spacing.sm }}>
          {statCards.map((s, i) => (
            <Card key={i} style={{ flex: 1 }}>
              <View style={{ padding: spacing.md, alignItems: 'center' }}>
                <Ionicons name={s.icon as any} size={20} color={colors.primary[600]} />
                <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900], marginTop: 4 }}>
                  {s.value}
                </Text>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], textAlign: 'center' }}>{s.label}</Text>
              </View>
            </Card>
          ))}
        </View>
      )}

      <FlatList
        data={onboardings}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchData(1, true)} />}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="No Onboardings Yet"
            message="Onboard your first customer to start earning commissions"
          />
        }
      />

      {totalPages > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: spacing.lg, gap: spacing.lg }}>
          <TouchableOpacity
            onPress={() => { setPage(p => Math.max(1, p - 1)); fetchData(Math.max(1, page - 1)); }}
            disabled={page <= 1}
            style={{
              paddingVertical: 8, paddingHorizontal: 16, borderRadius: borderRadius.md,
              borderWidth: 1, borderColor: page <= 1 ? colors.gray[200] : colors.gray[300],
            }}
          >
            <Text style={{ color: page <= 1 ? colors.gray[300] : colors.gray[700] }}>Previous</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Page {page} of {totalPages}</Text>
          <TouchableOpacity
            onPress={() => { setPage(p => Math.min(totalPages, p + 1)); fetchData(Math.min(totalPages, page + 1)); }}
            disabled={page >= totalPages}
            style={{
              paddingVertical: 8, paddingHorizontal: 16, borderRadius: borderRadius.md,
              backgroundColor: page >= totalPages ? colors.gray[200] : colors.primary[600],
            }}
          >
            <Text style={{ color: page >= totalPages ? colors.gray[400] : '#fff' }}>Next</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default withProtectedRoute(BusinessOnboardingsScreen, ['business']);
