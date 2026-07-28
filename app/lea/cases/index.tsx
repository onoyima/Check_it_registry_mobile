import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../../src/api/client";
import { Card, Badge, EmptyState, LoadingScreen } from "../../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../../src/constants/theme";
import { useTheme } from "../../../src/contexts/ThemeContext";
import { withProtectedRoute } from '../../../src/components/ProtectedRoute';

interface CaseItem {
  id: number;
  title: string;
  type: string;
  status: string;
  priority: string;
  assigned_to?: string;
  created_at: string;
}

function LEACasesScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "resolved">("active");

  const fetchCases = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<CaseItem[]>(`/api/lea-portal/cases${filter !== "all" ? `?status=${filter}` : ""}`);
      setCases(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to load cases.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useFocusEffect(useCallback(() => { setLoading(true); fetchCases(); }, [fetchCases]));
  const onRefresh = () => { setRefreshing(true); fetchCases(); };

  const filters = ["all", "active", "resolved"] as const;

  if (loading && !refreshing) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: themeColors.blue, padding: spacing[6] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff", flex: 1 }}>Active Cases</Text>
          <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: fontSize.sm }}>{cases.length}</Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", paddingHorizontal: spacing[4], paddingVertical: spacing[3], gap: spacing[2] }}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={{ paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderRadius: borderRadius.full, backgroundColor: filter === f ? themeColors.blue : colors.gray[200] }}
          >
            <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: filter === f ? "#fff" : colors.gray[600], textTransform: "capitalize" }}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchCases(); }} />
      ) : cases.length === 0 ? (
        <EmptyState icon="folder-open-outline" title="No cases" message={filter === "active" ? "No active cases" : "No resolved cases"} />
      ) : (
        <FlatList
          data={cases}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={themeColors.blue} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/lea/cases/${item.id}`)}>
              <Card style={{ marginBottom: spacing[3] }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: themeColors.blue + "15", justifyContent: "center", alignItems: "center" }}>
                    <Ionicons name="folder-outline" size={22} color={themeColors.blue} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>{item.title || `Case #${item.id}`}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], textTransform: "capitalize" }}>{item.type}</Text>
                    <View style={{ flexDirection: "row", gap: spacing[2], marginTop: spacing[1] }}>
                      <Badge variant={item.status === "resolved" ? "success" : "warning"}>{item.status}</Badge>
                      {item.priority === "high" && <Badge variant="error">{item.priority}</Badge>}
                    </View>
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

export default withProtectedRoute(LEACasesScreen, ['lea']);
