import { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useCart } from '../../src/contexts/CartContext';
import { colors as themeColors, spacing, fontSize, borderRadius, shadows } from '../../src/constants/theme';

interface DashboardStats {
  total_devices: number;
  verified_devices: number;
  lost_devices: number;
  found_devices: number;
  pending_reports: number;
  active_listings?: number;
  total_reports?: number;
  resolved_cases?: number;
  sold?: number;
  revenue?: number;
}

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { itemCount } = useCart();
  const { width } = useWindowDimensions();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setError(null);
      const endpoint = user?.role === 'admin'
        ? '/api/admin-dashboard'
        : user?.role === 'lea'
        ? '/api/lea-portal/dashboard'
        : '/api/user-portal/dashboard';
      const data = await api.get<DashboardStats>(endpoint);
      setStats(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.role]);

  useFocusEffect(useCallback(() => { setLoading(true); fetchStats(); }, [fetchStats]));

  const onRefresh = () => { setRefreshing(true); fetchStats(); };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </SafeAreaView>
    );
  }

  if (error && !stats) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing[6] }}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.red[500]} />
        <Text style={{ fontSize: fontSize.base, color: colors.gray[700], marginTop: spacing[3], textAlign: 'center' }}>{error}</Text>
        <TouchableOpacity onPress={() => { setLoading(true); fetchStats(); }}
          style={{ marginTop: spacing[4], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';
  const textColor = isDark ? colors.gray[100] : colors.gray[900];

  const statCards = [
    { label: 'Total Devices', value: stats?.total_devices ?? 0, icon: 'phone-portrait-outline', color: colors.primary[600] },
    { label: 'Verified', value: stats?.verified_devices ?? 0, icon: 'checkmark-circle-outline', color: colors.green[500] },
    { label: 'Lost/Stolen', value: stats?.lost_devices ?? 0, icon: 'warning-outline', color: colors.red[500] },
    { label: 'Found', value: stats?.found_devices ?? 0, icon: 'search-outline', color: colors.yellow[500] },
  ];

  const quickActions = [
    { label: 'Register Device', icon: 'add-circle-outline', route: '/device/register' as const, color: colors.primary[600] },
    { label: 'Report Lost', icon: 'flag-outline', route: '/reports/create' as const, color: colors.red[500] },
    { label: 'Report Found', icon: 'location-outline', route: '/reports/found' as const, color: colors.green[500] },
    { label: 'Marketplace', icon: 'storefront-outline', route: '/(tabs)/marketplace' as const, color: colors.purple[500] },
    { label: 'Notifications', icon: 'notifications-outline', route: '/notifications' as const, color: colors.yellow[500] },
    { label: 'Transfer Device', icon: 'swap-horizontal-outline', route: '/transfer' as const, color: colors.blue[500] },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing[8] }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
      >
        <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[12] }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff' }}>
                Welcome, {user?.name?.split(' ')[0] || 'User'}
              </Text>
              <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1] }}>
                {user?.role === 'admin' ? 'Admin Dashboard' : user?.role === 'lea' ? 'LEA Portal' : 'Your Dashboard'}
              </Text>
            </View>
            {itemCount > 0 && (
              <TouchableOpacity
                onPress={() => router.push('/marketplace/cart')}
                style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: borderRadius.lg, padding: spacing[2], position: 'relative' }}
              >
                <Ionicons name="cart-outline" size={22} color="#fff" />
                <View style={{ position: 'absolute', top: -4, right: -4, backgroundColor: colors.white, borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2 }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: colors.primary[600] }}>{itemCount}</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={{ marginTop: -spacing[8], paddingHorizontal: spacing[4] }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] }}>
            {statCards.map((card) => (
              <View key={card.label} style={{ flex: 1, minWidth: (width - spacing[4] * 2 - spacing[3]) / 2 - 1, backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[4], ...shadows.sm }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: card.color + '15', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name={card.icon as any} size={20} color={card.color} />
                  </View>
                  <View>
                    <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: textColor }}>{card.value}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 1 }}>{card.label}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing[6], marginTop: spacing[8] }}>
          <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: textColor, marginBottom: spacing[4] }}>Quick Actions</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] }}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.label}
                onPress={() => router.push(action.route)}
                style={{ width: (width - spacing[6] * 2 - spacing[3] * 2) / 3, backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[4], alignItems: 'center', ...shadows.sm }}
              >
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: action.color + '15', justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name={action.icon as any} size={22} color={action.color} />
                </View>
                <Text style={{ fontSize: fontSize.xs, fontWeight: '500', color: textColor, marginTop: spacing[2], textAlign: 'center' }}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {stats && stats.pending_reports > 0 && (
          <TouchableOpacity
            onPress={() => router.push('/reports')}
            style={{ marginHorizontal: spacing[6], marginTop: spacing[6], backgroundColor: colors.yellow[500] + '15', borderRadius: borderRadius.xl, padding: spacing[4], flexDirection: 'row', alignItems: 'center', gap: spacing[3], borderWidth: 1, borderColor: colors.yellow[500] + '30' }}
          >
            <Ionicons name="time-outline" size={24} color={colors.yellow[500]} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600', color: textColor, fontSize: fontSize.sm }}>
                {stats.pending_reports} pending report{stats.pending_reports > 1 ? 's' : ''}
              </Text>
              <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Requires your attention</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
