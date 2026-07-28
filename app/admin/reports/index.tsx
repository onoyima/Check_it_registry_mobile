import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../../src/api/client";
import { Card, Badge, EmptyState, LoadingScreen } from "../../../src/components";
import { spacing, fontSize, borderRadius, themeColors } from "../../../src/constants/theme";
import { useTheme } from "../../../src/contexts/ThemeContext";
import type { Report } from "../../../src/types";
import { withProtectedRoute } from "../../../src/components/ProtectedRoute";

function AdminReportsScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Report[]>("/api/admin-dashboard/reports");
      setReports(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to load reports.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchReports(); }, [fetchReports]));

  const onRefresh = () => { setRefreshing(true); fetchReports(); };

  if (loading && !refreshing) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff", flex: 1 }}>All Reports</Text>
          <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: fontSize.sm }}>{reports.length} total</Text>
        </View>
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchReports(); }} />
      ) : reports.length === 0 ? (
        <EmptyState icon="flag-outline" title="No reports" message="No reports have been filed" />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/reports/${item.id}`)}>
              <Card style={{ marginBottom: spacing[3] }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: (item.type === "loss" || item.type === "stolen" ? themeColors.red : themeColors.green) + "15", justifyContent: "center", alignItems: "center" }}>
                    <Ionicons name={item.type === "loss" || item.type === "stolen" ? "warning-outline" : "location-outline"} size={22} color={item.type === "loss" || item.type === "stolen" ? themeColors.red : themeColors.green} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900], textTransform: "capitalize" }}>{item.type} Report</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>{item.description}</Text>
                    <Badge variant={item.status === "resolved" ? "success" : item.status === "investigating" ? "warning" : "error"} style={{ marginTop: spacing[1], alignSelf: "flex-start" }}>
                      {item.status?.replace(/_/g, " ")}
                    </Badge>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

export default withProtectedRoute(AdminReportsScreen, ['admin']);
