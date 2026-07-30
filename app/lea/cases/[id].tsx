import { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../../src/api/client";
import { Card, Badge, LoadingScreen } from "../../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../../src/constants/theme";
import { useTheme } from "../../../src/contexts/ThemeContext";
import { withProtectedRoute } from '../../../src/components/ProtectedRoute';

interface CaseDetail {
  id: number;
  title?: string;
  description?: string;
  type: string;
  status: string;
  priority: string;
  created_at: string;
  device?: { brand: string; model: string; imei: string };
  reporter?: { name: string; email: string; phone: string };
}

function LEACaseDetailScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCase = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<CaseDetail>(`/api/lea-portal/cases/${id}`);
      setCaseDetail(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load case.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { fetchCase(); }, [fetchCase]));

  const updateStatus = async (status: string) => {
    try {
      await api.put(`/api/lea-portal/cases/${id}/status`, { status });
      fetchCase();
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Failed to update.");
    }
  };

  if (loading) return <LoadingScreen />;

  if (error || !caseDetail) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: "center", alignItems: "center" }}>
        <Ionicons name="alert-circle-outline" size={48} color={themeColors.red} />
        <Text style={{ marginTop: spacing[3], color: colors.gray[600] }}>{error || "Case not found"}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: spacing[4], backgroundColor: themeColors.blue, borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }}>
        <View style={{ backgroundColor: themeColors.blue, padding: spacing[6], flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize.xl, fontWeight: "700", color: "#fff" }}>{caseDetail.title || `Case #${caseDetail.id}`}</Text>
            <Text style={{ fontSize: fontSize.sm, color: "rgba(255,255,255,0.8)", textTransform: "capitalize" }}>{caseDetail.type}</Text>
          </View>
          <Badge variant={caseDetail.status === "resolved" ? "success" : "warning"}>{caseDetail.status}</Badge>
        </View>

        <View style={{ padding: spacing[4] }}>
          <Card>
            {caseDetail.description && (
              <View style={{ marginBottom: spacing[4] }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700] }}>Description</Text>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[800], marginTop: spacing[1], lineHeight: 22 }}>{caseDetail.description}</Text>
              </View>
            )}
            <View style={{ flexDirection: "row", gap: spacing[4] }}>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Priority: <Text style={{ fontWeight: "600", color: caseDetail.priority === "high" ? themeColors.red : colors.gray[800], textTransform: "capitalize" }}>{caseDetail.priority}</Text></Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Created: {caseDetail.created_at ? new Date(caseDetail.created_at).toLocaleDateString() : "N/A"}</Text>
            </View>
          </Card>

          {caseDetail.device && (
            <Card style={{ marginTop: spacing[4] }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[3] }}>Device</Text>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[800] }}>{caseDetail.device.brand} {caseDetail.device.model}</Text>
              {caseDetail.device.imei && <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>IMEI: {caseDetail.device.imei}</Text>}
            </Card>
          )}

          {caseDetail.reporter && (
            <Card style={{ marginTop: spacing[4] }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[3] }}>Reporter</Text>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[800] }}>{caseDetail.reporter.name}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{caseDetail.reporter.email}</Text>
              {caseDetail.reporter.phone && <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{caseDetail.reporter.phone}</Text>}
            </Card>
          )}

          <View style={{ flexDirection: "row", gap: spacing[3], marginTop: spacing[4] }}>
            <TouchableOpacity onPress={() => updateStatus("under_investigation")} style={{ flex: 1, backgroundColor: themeColors.yellow, borderRadius: borderRadius.lg, padding: spacing[3], alignItems: "center" }}>
              <Text style={{ color: "#fff", fontWeight: "600" }}>Investigate</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => updateStatus("resolved")} style={{ flex: 1, backgroundColor: themeColors.green, borderRadius: borderRadius.lg, padding: spacing[3], alignItems: "center" }}>
              <Text style={{ color: "#fff", fontWeight: "600" }}>Resolve</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(LEACaseDetailScreen, ['lea']);
