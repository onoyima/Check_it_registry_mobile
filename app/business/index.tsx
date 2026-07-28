import { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, LoadingScreen, EmptyState } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import { withProtectedRoute } from "../../src/components/ProtectedRoute";

interface BusinessData {
  total_devices_sold: number;
  total_revenue: number;
  pending_orders: number;
  verified_devices: number;
}

function BusinessDashboardScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [data, setData] = useState<BusinessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get<BusinessData>("/api/business/dashboard");
      setData(res);
    } catch (_) {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchData(); }, [fetchData]));
  const onRefresh = () => { setRefreshing(true); fetchData(); };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Business Portal</Text>
        </View>
        <Text style={{ fontSize: fontSize.base, color: "rgba(255,255,255,0.8)", marginTop: spacing[1] }}>Device sales & inventory</Text>
      </View>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing[3], padding: spacing[4] }}>
          {[
            { label: "Devices Sold", value: data?.total_devices_sold ?? 0, icon: "checkmark-done-outline", color: themeColors.green },
            { label: "Revenue", value: data?.total_revenue ? `GH₵${data.total_revenue}` : "GH₵0", icon: "cash-outline", color: themeColors.green },
            { label: "Pending Orders", value: data?.pending_orders ?? 0, icon: "time-outline", color: themeColors.yellow },
            { label: "Verified Devices", value: data?.verified_devices ?? 0, icon: "shield-checkmark-outline", color: themeColors.blue },
          ].map((card) => (
            <View key={card.label} style={{ flex: 1, minWidth: "45%", backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[4] }}>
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
              { label: "Inventory", icon: "cube-outline", route: "/business/listings" },
              { label: "Marketplace", icon: "storefront-outline", route: "/(tabs)/marketplace" },
              { label: "Orders", icon: "receipt-outline", route: "/business/seller-orders" },
            ].map((link, idx) => (
              <TouchableOpacity key={link.label} onPress={() => router.push(link.route)} style={{ flexDirection: "row", alignItems: "center", padding: spacing[4], borderBottomWidth: idx < 2 ? 1 : 0, borderBottomColor: colors.gray[100] }}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary[600] + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={link.icon as any} size={20} color={colors.primary[600]} />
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

export default withProtectedRoute(BusinessDashboardScreen, ['business']);
