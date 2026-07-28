import { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, LoadingScreen } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

interface LEADashboardData {
  active_cases: number;
  resolved_cases: number;
  pending_reports: number;
  total_flagged_devices: number;
  recent_cases?: any[];
}

function LEADashboardScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [data, setData] = useState<LEADashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await api.get<LEADashboardData>("/api/lea-portal/dashboard");
      setData(res);
    } catch (_) {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchDashboard(); }, [fetchDashboard]));
  const onRefresh = () => { setRefreshing(true); fetchDashboard(); };

  if (loading) return <LoadingScreen />;

  const statCards = [
    { label: "Active Cases", value: data?.active_cases ?? 0, icon: "folder-open-outline", color: themeColors.blue },
    { label: "Resolved", value: data?.resolved_cases ?? 0, icon: "checkmark-circle-outline", color: themeColors.green },
    { label: "Pending Reports", value: data?.pending_reports ?? 0, icon: "time-outline", color: themeColors.yellow },
    { label: "Flagged Devices", value: data?.total_flagged_devices ?? 0, icon: "warning-outline", color: themeColors.red },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={themeColors.blue} />}>
        <View style={{ backgroundColor: themeColors.blue, padding: spacing[6] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>LEA Dashboard</Text>
          </View>
          <Text style={{ fontSize: fontSize.base, color: "rgba(255,255,255,0.8)", marginTop: spacing[1] }}>
            Law enforcement operations
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing[3], padding: spacing[4] }}>
          {statCards.map((card) => (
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
          <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[4] }}>Quick Actions</Text>
          <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, overflow: "hidden" }}>
            {[
              { label: "Active Cases", icon: "folder-open-outline", route: "/lea/cases" },
              { label: "Search Devices", icon: "search-outline", route: "/search" },
              { label: "Found Device Reports", icon: "location-outline", route: "/reports/found" },
              { label: "All Reports", icon: "flag-outline", route: "/reports" },
            ].map((link, idx) => (
              <TouchableOpacity
                key={link.label}
                onPress={() => router.push(link.route)}
                style={{ flexDirection: "row", alignItems: "center", padding: spacing[4], borderBottomWidth: idx < 3 ? 1 : 0, borderBottomColor: colors.gray[100] }}
              >
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: themeColors.blue + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={link.icon as any} size={20} color={themeColors.blue} />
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

export default withProtectedRoute(LEADashboardScreen, ['lea']);
