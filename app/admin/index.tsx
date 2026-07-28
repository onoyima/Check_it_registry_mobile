import { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { LoadingScreen } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import { withProtectedRoute } from "../../src/components/ProtectedRoute";

interface AdminStats {
  total_users: number;
  total_devices: number;
  total_reports: number;
  pending_reports: number;
  total_listings: number;
  total_transactions: number;
}

function AdminDashboardScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const data = await api.get<AdminStats>("/api/admin-dashboard");
      setStats(data);
    } catch (_) {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchStats(); }, [fetchStats]));

  const onRefresh = () => { setRefreshing(true); fetchStats(); };

  if (loading) return <LoadingScreen />;

  const cards = [
    { label: "Users", value: stats?.total_users ?? 0, icon: "people-outline", color: themeColors.blue },
    { label: "Devices", value: stats?.total_devices ?? 0, icon: "phone-portrait-outline", color: colors.primary[600] },
    { label: "Reports", value: stats?.total_reports ?? 0, icon: "flag-outline", color: themeColors.yellow },
    { label: "Pending", value: stats?.pending_reports ?? 0, icon: "time-outline", color: themeColors.red },
    { label: "Listings", value: stats?.total_listings ?? 0, icon: "storefront-outline", color: themeColors.purple },
    { label: "Transactions", value: stats?.total_transactions ?? 0, icon: "card-outline", color: themeColors.green },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Admin Dashboard</Text>
          </View>
          <Text style={{ fontSize: fontSize.base, color: "rgba(255,255,255,0.8)", marginTop: spacing[1] }}>System overview</Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing[3], padding: spacing[4] }}>
          {cards.map((card) => (
            <View key={card.label} style={{ flex: 1, minWidth: "45%", backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[4], shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: card.color + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={card.icon as any} size={22} color={card.color} />
                </View>
                <View>
                  <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: colors.gray[900] }}>{card.value}</Text>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>{card.label}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={{ padding: spacing[4] }}>
          <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[4] }}>Management</Text>
          <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, overflow: "hidden" }}>
            {[
              { label: "Manage Devices", icon: "phone-portrait-outline", route: "/admin/devices/index" },
              { label: "User Management", icon: "people-outline", route: "/admin/users" },
              { label: "Reports", icon: "flag-outline", route: "/admin/reports/index" },
              { label: "Analytics", icon: "bar-chart-outline", route: "/admin/analytics" },
            ].map((link, idx) => (
              <TouchableOpacity
                key={link.label}
                onPress={() => router.push(link.route)}
                style={{ flexDirection: "row", alignItems: "center", padding: spacing[4], borderBottomWidth: idx < 3 ? 1 : 0, borderBottomColor: colors.gray[100] }}
              >
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.gray[100], justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={link.icon as any} size={18} color={colors.gray[600]} />
                </View>
                <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, fontWeight: "500", color: colors.gray[800] }}>{link.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(AdminDashboardScreen, ['admin']);
