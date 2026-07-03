import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader, Input } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function RegisterDeviceScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [form, setForm] = useState({
    imei: "", brand: "", model: "", color: "", storage: "", purchase_date: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async () => {
    if (!form.imei.trim() || !form.brand.trim() || !form.model.trim()) {
      setError("IMEI, Brand, and Model are required.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post("/api/device-management", form);
      Alert.alert("Success", "Device registered successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      setError(e?.message || "Failed to register device.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Register Device" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing[4] }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>IMEI *</Text>
          <Input
            placeholder="Enter device IMEI"
            value={form.imei}
            onChangeText={(v) => update("imei", v)}
            keyboardType="number-pad"
            maxLength={15}
            icon="phone-portrait-outline"
          />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1], marginTop: spacing[4] }}>Brand *</Text>
          <Input
            placeholder="e.g. Samsung, Apple"
            value={form.brand}
            onChangeText={(v) => update("brand", v)}
            icon="business-outline"
          />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1], marginTop: spacing[4] }}>Model *</Text>
          <Input
            placeholder="e.g. Galaxy S24, iPhone 16"
            value={form.model}
            onChangeText={(v) => update("model", v)}
            icon="cube-outline"
          />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1], marginTop: spacing[4] }}>Color</Text>
          <Input
            placeholder="e.g. Phantom Black"
            value={form.color}
            onChangeText={(v) => update("color", v)}
            icon="color-palette-outline"
          />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1], marginTop: spacing[4] }}>Storage</Text>
          <Input
            placeholder="e.g. 256GB"
            value={form.storage}
            onChangeText={(v) => update("storage", v)}
            icon="server-outline"
          />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1], marginTop: spacing[4] }}>Purchase Date</Text>
          <Input
            placeholder="YYYY-MM-DD"
            value={form.purchase_date}
            onChangeText={(v) => update("purchase_date", v)}
            icon="calendar-outline"
          />

          {error && (
            <View style={{ marginTop: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !form.imei.trim() || !form.brand.trim() || !form.model.trim()}
            style={{
              backgroundColor: loading || !form.imei.trim() || !form.brand.trim() || !form.model.trim() ? colors.gray[300] : colors.primary[600],
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              marginTop: spacing[6], flexDirection: "row", gap: spacing[2],
            }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="save-outline" size={20} color="#fff" />}
            <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
              {loading ? "Saving..." : "Register Device"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
