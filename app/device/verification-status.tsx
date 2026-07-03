import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Card, Badge, EmptyState, LoadingScreen } from '../../src/components';
import { colors as themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { Device } from '../../src/types';

export default function DeviceVerificationStatusScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDevices = useCallback(async () => {
    try {
      const data = await api.get<Device[]>('/device-management/my-devices');
      setDevices(Array.isArray(data) ? data : []);
    } catch {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchDevices(); }, [fetchDevices]));

  if (loading) return <LoadingScreen />;

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';
  const textColor = isDark ? colors.gray[100] : colors.gray[900];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Verification Status</Text>
        </View>
      </View>

      {devices.length === 0 ? (
        <EmptyState icon="shield-outline" title="No devices registered"
          message="Register a device to check its verification status"
          actionLabel="Register Device"
          onAction={() => router.push('/device/register')} />
      ) : (
        <FlatList
          data={devices}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDevices(); }} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/device/${item.id}`)}>
              <Card style={{ marginBottom: spacing[3] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
                  <View style={{ width: 48, height: 48, borderRadius: borderRadius.lg, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="phone-portrait" size={24} color={colors.primary[600]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: textColor }}>{item.brand} {item.model}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }}>
                      {item.imei || item.serial_number || 'N/A'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: spacing[1] }}>
                    <Badge variant={item.is_verified ? 'success' : 'warning'}>
                      {item.is_verified ? 'Verified' : 'Pending'}
                    </Badge>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[400] }}>{item.status}</Text>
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
