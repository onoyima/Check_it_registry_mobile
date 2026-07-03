import { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Animated, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, LoadingScreen } from "../../src/components";
import { spacing, fontSize, borderRadius, themeColors } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import type { Report } from "../../src/types";

export default function ReportDetailScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Report>(`/api/report-management/${id}`);
      setReport(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load report.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { fetchReport(); }, [fetchReport]));

  if (loading) return <LoadingScreen />;

  if (error || !report) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: "center", alignItems: "center" }}>
        <Ionicons name="alert-circle-outline" size={48} color={themeColors.red} />
        <Text style={{ marginTop: spacing[3], color: colors.gray[600] }}>{error || "Report not found"}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: spacing[4], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const typeColor = report.type === "loss" || report.type === "stolen" ? themeColors.red : themeColors.green;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6], flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize.xl, fontWeight: "700", color: "#fff", textTransform: "capitalize" }}>
              {report.type} Report
            </Text>
            <Text style={{ fontSize: fontSize.sm, color: "rgba(255,255,255,0.8)" }}>Report #{report.id}</Text>
          </View>
          <Badge variant={report.status === "resolved" ? "success" : report.status === "investigating" ? "warning" : "error"}>
            {report.status?.replace(/_/g, " ")}
          </Badge>
        </View>

        <View style={{ padding: spacing[4] }}>
          <Card>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3], marginBottom: spacing[4] }}>
              <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: typeColor + "15", justifyContent: "center", alignItems: "center" }}>
                <Ionicons name={report.type === "loss" || report.type === "stolen" ? "warning-outline" : "location-outline"} size={24} color={typeColor} />
              </View>
              <View>
                <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[900], textTransform: "capitalize" }}>
                  {report.type} Device
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>
                  Filed on {report.created_at ? new Date(report.created_at).toLocaleDateString() : "N/A"}
                </Text>
              </View>
            </View>

            <View style={{ height: 1, backgroundColor: colors.gray[100], marginBottom: spacing[4] }} />

            <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700] }}>Description</Text>
            <Text style={{ fontSize: fontSize.base, color: colors.gray[800], marginTop: spacing[1], lineHeight: 22 }}>
              {report.description}
            </Text>

            {report.device && (
              <View style={{ marginTop: spacing[4] }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700] }}>Device Details</Text>
                <Text style={{ fontSize: fontSize.base, color: colors.primary[600], fontWeight: "500", marginTop: spacing[1] }}>
                  {report.device.brand} {report.device.model}
                </Text>
                {report.device.imei && (
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>IMEI: {report.device.imei}</Text>
                )}
              </View>
            )}
          </Card>

          {report.status !== "resolved" && (
            <View style={{ flexDirection: "row", gap: spacing[3], marginTop: spacing[4] }}>
              <TouchableOpacity
                onPress={async () => {
                  try {
                    await api.patch(`/api/report-management/${id}`, { status: "resolved" });
                    fetchReport();
                  } catch (e: any) {
                    Alert.alert("Error", e?.message || "Failed to update.");
                  }
                }}
                style={{ flex: 1, backgroundColor: themeColors.green, borderRadius: borderRadius.lg, padding: spacing[3], alignItems: "center" }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Mark Resolved</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  try {
                    await api.patch(`/api/report-management/${id}`, { status: "under_investigation" });
                    fetchReport();
                  } catch (e: any) {
                    Alert.alert("Error", e?.message || "Failed to update.");
                  }
                }}
                style={{ backgroundColor: themeColors.yellow, borderRadius: borderRadius.lg, padding: spacing[3], alignItems: "center", paddingHorizontal: spacing[4] }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Investigate</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
