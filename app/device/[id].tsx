import { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, LoadingScreen } from "../../src/components";
import { useTheme } from "../../src/contexts/ThemeContext";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import type { Device } from "../../src/types";

export default function DeviceDetailScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fadeAnim = useState(() => new Animated.Value(0))[0];

  const fetchDevice = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Device>(`/api/device-management/${id}`);
      setDevice(data);
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } catch (e: any) {
      setError(e?.message || "Failed to load device details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { fetchDevice(); }, [fetchDevice]));

  const handleRelease = () => {
    Alert.alert(
      "Release Device",
      `Release "${device?.brand} ${device?.model}" from your account?\n\nIt will be available for a new owner to register. This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Release",
          style: "destructive",
          onPress: async () => {
            try {
              await api.post(`/api/device-management/${id}/release`, {});
              Alert.alert("Released", "Device released successfully. New owner can now register it.", [
                { text: "OK", onPress: () => router.back() }
              ]);
            } catch (e: any) {
              Alert.alert("Error", e?.message || "Failed to release device.");
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert("Delete Device", "Are you sure? This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.del(`/api/device-management/${id}`);
            Alert.alert("Deleted", "Device has been removed.", [{ text: "OK", onPress: () => router.back() }]);
          } catch (e: any) {
            Alert.alert("Error", e?.message || "Failed to delete device.");
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen />;

  if (error || !device) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: "center", alignItems: "center" }}>
        <Ionicons name="alert-circle-outline" size={48} color={themeColors.red} />
        <Text style={{ marginTop: spacing[3], color: colors.gray[600] }}>{error || "Device not found"}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: spacing[4], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const detailRows = [
    { label: "IMEI", value: device.imei, icon: "key-outline" },
    { label: "Brand", value: device.brand, icon: "business-outline" },
    { label: "Model", value: device.model, icon: "cube-outline" },
    { label: "Color", value: device.color, icon: "color-palette-outline" },
    { label: "Storage", value: device.storage, icon: "server-outline" },
    { label: "Status", value: device.status, icon: "flag-outline" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6], flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize.xl, fontWeight: "700", color: "#fff" }}>
              {device.brand} {device.model}
            </Text>
            <Text style={{ fontSize: fontSize.sm, color: "rgba(255,255,255,0.8)" }}>Device Details</Text>
          </View>
          <View style={{ flexDirection: "row", gap: spacing[2] }}>
            <Badge variant={device.is_verified ? "success" : "warning"}>
              {device.is_verified ? "Verified" : "Unverified"}
            </Badge>
          </View>
        </View>

        <Animated.View style={{ padding: spacing[4], opacity: fadeAnim }}>
          <Card>
            {detailRows.map((row) => (
              <View key={row.label} style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
                <Ionicons name={row.icon as any} size={18} color={colors.gray[400]} style={{ width: 24 }} />
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], width: 80 }}>{row.label}</Text>
                <Text style={{ flex: 1, fontSize: fontSize.base, fontWeight: "500", color: colors.gray[800] }}>{row.value || "N/A"}</Text>
              </View>
            ))}
          </Card>

          {device.reports && device.reports.length > 0 && (
            <View style={{ marginTop: spacing[4] }}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginBottom: spacing[3] }}>Reports</Text>
              {device.reports.map((r: any) => (
                <Card key={r.id} style={{ marginBottom: spacing[2] }}>
                  <Text style={{ fontWeight: "600", color: colors.gray[800] }}>{r.type}</Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: 2 }}>{r.description}</Text>
                  <Badge variant={r.status === "resolved" ? "success" : "warning"} style={{ marginTop: spacing[2], alignSelf: "flex-start" }}>{r.status}</Badge>
                </Card>
              ))}
            </View>
          )}

          <View style={{ flexDirection: "row", gap: spacing[3], marginTop: spacing[6] }}>
            <TouchableOpacity
              onPress={() => router.push(`/transfer/new?deviceId=${device.id}`)}
              style={{ flex: 1, backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, padding: spacing[3], alignItems: "center", flexDirection: "row", justifyContent: "center", gap: spacing[2] }}
            >
              <Ionicons name="swap-horizontal-outline" size={18} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.sm }}>Transfer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`/reports/create?deviceId=${device.id}`)}
              style={{ flex: 1, backgroundColor: themeColors.red, borderRadius: borderRadius.lg, padding: spacing[3], alignItems: "center", flexDirection: "row", justifyContent: "center", gap: spacing[2] }}
            >
              <Ionicons name="flag-outline" size={18} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.sm }}>Report</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleRelease}
              style={{ backgroundColor: isDark ? colors.gray[700] : '#fff', borderRadius: borderRadius.lg, padding: spacing[3], borderWidth: 1, borderColor: themeColors.yellow, justifyContent: "center", alignItems: "center" }}
            >
              <Ionicons name="log-out-outline" size={18} color={themeColors.yellow} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDelete}
              style={{ backgroundColor: isDark ? colors.gray[700] : '#fff', borderRadius: borderRadius.lg, padding: spacing[3], borderWidth: 1, borderColor: themeColors.red, justifyContent: "center", alignItems: "center" }}
            >
              <Ionicons name="trash-outline" size={18} color={themeColors.red} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
