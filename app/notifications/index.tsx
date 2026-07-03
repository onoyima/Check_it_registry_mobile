import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Card, EmptyState, LoadingScreen } from '../../src/components';
import { colors as themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { Notification } from '../../src/types';

const typeIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  report: 'document-text-outline',
  transfer: 'swap-horizontal-outline',
  marketplace: 'storefront-outline',
  device: 'phone-portrait-outline',
  alert: 'warning-outline',
  system: 'settings-outline',
};

const typeColors: Record<string, string> = {
  report: '#3b82f6',
  transfer: '#8b5cf6',
  marketplace: '#10b981',
  device: '#f59e0b',
  alert: '#ef4444',
  system: '#6b7280',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await api.get<Notification[]>('/api/notifications');
      setNotifications(Array.isArray(data) ? data : []);
    } catch {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchNotifications(); }, [fetchNotifications]));

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/api/notifications/${id}`, { is_read: true });
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    } catch {}
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/api/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {}
  };

  if (loading) return <LoadingScreen />;

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';
  const textColor = isDark ? colors.gray[100] : colors.gray[900];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>
            Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
          </Text>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead} style={{ padding: spacing[2] }}>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: fontSize.sm, fontWeight: '500' }}>Mark All Read</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {notifications.length === 0 ? (
        <EmptyState icon="notifications-off-outline" title="No notifications" message="You're all caught up!" />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing[4] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchNotifications(); }} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => markAsRead(item.id)}>
              <Card style={{ marginBottom: spacing[2], opacity: item.is_read ? 0.7 : 1 }}>
                <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: (typeColors[item.type] || colors.gray[500]) + '20', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name={typeIcons[item.type] || 'notifications-outline'} size={20} color={typeColors[item.type] || colors.gray[500]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Text style={{ fontSize: fontSize.base, fontWeight: item.is_read ? '500' : '600', color: textColor, flex: 1 }} numberOfLines={1}>
                        {item.title}
                      </Text>
                      {!item.is_read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary[600], marginLeft: spacing[2], marginTop: 4 }} />}
                    </View>
                    <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: 2 }} numberOfLines={2}>
                      {item.message}
                    </Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[400], marginTop: 4 }}>
                      {new Date(item.created_at).toLocaleDateString()} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
