import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, RefreshControl, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useToast } from '../../src/contexts/ToastContext';
import { colors as themeColors, spacing, fontSize, borderRadius, shadows } from '../../src/constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, refreshUser } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<{ devices: number; reports: number; listings: number } | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const data = await api.get<{ devices: number; reports: number; listings: number }>('/api/profile/stats');
      setStats(data);
    } catch {}
  }, []);

  useFocusEffect(useCallback(() => { fetchStats(); }, [fetchStats]));

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    await fetchStats();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/'); } },
    ]);
  };

  const menuItems = [
    { label: 'Edit Profile', icon: 'person-outline', route: '/profile/edit' },
    { label: 'Change Password', icon: 'lock-closed-outline', route: '/profile/change-password' },
    { label: 'Notifications', icon: 'notifications-outline', route: '/notifications' },
    { label: 'KYC Verification', icon: 'shield-checkmark-outline', route: '/kyc' },
    { label: 'Cart', icon: 'cart-outline', route: '/marketplace/cart' },
    { label: 'Marketplace Inbox', icon: 'chatbubble-ellipses-outline', route: '/marketplace/inbox' },
    { label: 'Settings', icon: 'settings-outline', route: '/settings' },
    { label: 'Privacy Policy', icon: 'shield-outline', route: '/privacy' },
  ];

  const roleBadgeColor = user?.role === 'admin' ? colors.red[500] : user?.role === 'lea' ? colors.blue[500] : colors.primary[600];
  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing[8] }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary[600]} />}
      >
        <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[16], alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.push('/profile/edit')}>
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' }}>
              <Ionicons name="person" size={44} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', marginTop: spacing[3] }}>
            {user?.name || 'User'}
          </Text>
          <Text style={{ fontSize: fontSize.sm, color: 'rgba(255,255,255,0.8)' }}>{user?.email}</Text>
          <View style={{ flexDirection: 'row', gap: spacing[2], marginTop: spacing[2] }}>
            <View style={{ paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderRadius: borderRadius.full, backgroundColor: roleBadgeColor + '30' }}>
              <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color: '#fff', textTransform: 'uppercase' }}>
                {user?.role || 'user'}
              </Text>
            </View>
            {user?.is_kyc_verified && (
              <View style={{ paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderRadius: borderRadius.full, backgroundColor: '#22c55e30' }}>
                <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color: '#22c55e' }}>KYC ✓</Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ marginTop: -spacing[8], paddingHorizontal: spacing[4] }}>
          {stats && (
            <View style={{ flexDirection: 'row', gap: spacing[2], marginBottom: spacing[4] }}>
              <View style={{ flex: 1, backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[3], alignItems: 'center', ...shadows.sm }}>
                <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.primary[600] }}>{stats.devices}</Text>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Devices</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[3], alignItems: 'center', ...shadows.sm }}>
                <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.red[500] }}>{stats.reports}</Text>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Reports</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[3], alignItems: 'center', ...shadows.sm }}>
                <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.blue[500] }}>{stats.listings}</Text>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Listings</Text>
              </View>
            </View>
          )}

          <View style={{ backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[2], ...shadows.sm }}>
            {menuItems.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                onPress={() => router.push(item.route as any)}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[4], paddingHorizontal: spacing[4], borderBottomWidth: idx < menuItems.length - 1 ? 1 : 0, borderBottomColor: colors.gray[200] }}
              >
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name={item.icon as any} size={18} color={colors.gray[600]} />
                </View>
                <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, fontWeight: '500', color: colors.gray[800] }}>
                  {item.label}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
              </TouchableOpacity>
            ))}
          </View>

          {user?.role !== 'admin' && user?.role !== 'lea' && !user?.is_kyc_verified && (
            <TouchableOpacity
              onPress={() => router.push('/kyc')}
              style={{ marginTop: spacing[4], backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[4], flexDirection: 'row', alignItems: 'center', gap: spacing[3], borderWidth: 1, borderColor: colors.yellow[500], ...shadows.sm }}
            >
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.yellow[50], justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="shield-checkmark" size={22} color={colors.yellow[500]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[800] }}>Verify Your Identity</Text>
                <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Complete KYC to unlock all features</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
            </TouchableOpacity>
          )}

          <View style={{ flexDirection: 'row', gap: spacing[2], marginTop: spacing[4] }}>
            <TouchableOpacity
              onPress={handleLogout}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[4], gap: spacing[2], ...shadows.sm }}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.red[500]} />
              <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.red[500] }}>Logout</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={toggleTheme}
              style={{ backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[4], aspectRatio: 1, justifyContent: 'center', alignItems: 'center', ...shadows.sm }}
            >
              <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={22} color={colors.gray[600]} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
