import { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { LoadingScreen } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import { withProtectedRoute } from "../../src/components/ProtectedRoute";

interface AnalyticsData {
  total_users: number;
  total_devices: number;
  total_reports: number;
  total_transactions: number;
  report_by_type: { type: string; count: number }[];
  devices_by_status: { status: string; count: number }[];
}

function AnalyticsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.get<AnalyticsData>("/api/analytics/overview");
      setData(res);
    } catch (_) {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchAnalytics(); }, [fetchAnalytics]));
  const onRefresh = () => { setRefreshing(true); fetchAnalytics(); };

  if (loading) return <LoadingScreen />;

  const summaryCards = [
    { label: "Users", value: data?.total_users ?? 0, icon: "people-outline", color: themeColors.blue },
    { label: "Devices", value: data?.total_devices ?? 0, icon: "phone-portrait-outline", color: colors.primary[600] },
    { label: "Reports", value: data?.total_reports ?? 0, icon: "flag-outline", color: themeColors.yellow },
    { label: "Transactions", value: data?.total_transactions ?? 0, icon: "card-outline", color: themeColors.green },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Analytics</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing[3], padding: spacing[4] }}>
          {summaryCards.map((card) => (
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

        {data?.report_by_type && data.report_by_type.length > 0 && (
          <View style={{ padding: spacing[4] }}>
            <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[3] }}>Reports by Type</Text>
            <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[4] }}>
              {data.report_by_type.map((r) => (
                <View key={r.type} style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
                  <Text style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[700], textTransform: "capitalize" }}>{r.type}</Text>
                  <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>{r.count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {data?.devices_by_status && data.devices_by_status.length > 0 && (
          <View style={{ padding: spacing[4] }}>
            <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[3] }}>Devices by Status</Text>
            <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[4] }}>
              {data.devices_by_status.map((d) => (
                <View key={d.status} style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
                  <Text style={{ flex: 1, fontSize: fontSize.base, color: colors.gray[700], textTransform: "capitalize" }}>{d.status}</Text>
                  <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>{d.count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(AnalyticsScreen, ['admin']);
