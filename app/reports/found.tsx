import { useState, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader } from "../../src/components";
import { spacing, fontSize, borderRadius, themeColors } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function ReportFoundDeviceScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [form, setForm] = useState({
    imei: "", brand: "", model: "", color: "", location: "", description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async () => {
    if (!form.description.trim()) { setError("Description is required."); return; }
    setLoading(true);
    setError(null);
    try {
      await api.post("/api/found-device/report", form);
      Alert.alert("Thank You", "Found device report submitted. We'll try to locate the owner.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      setError(e?.message || "Failed to submit report.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[4], paddingVertical: spacing[3], fontSize: fontSize.base,
    color: colors.gray[900], marginTop: spacing[1], backgroundColor: isDark ? colors.gray[800] : "#fff",
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Report Found Device" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing[4] }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <View style={{ alignItems: "center", marginBottom: spacing[6] }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: themeColors.green + "15", justifyContent: "center", alignItems: "center" }}>
              <Ionicons name="location-outline" size={32} color={themeColors.green} />
            </View>
            <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginTop: spacing[3] }}>
              Found a Device?
            </Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], textAlign: "center", marginTop: spacing[1] }}>
              Help return it to its rightful owner
            </Text>
          </View>

          {(["imei", "brand", "model", "color"] as const).map((field) => (
            <View key={field} style={{ marginBottom: spacing[4] }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1], textTransform: "capitalize" }}>
                {field === "imei" ? "IMEI (if available)" : field}
              </Text>
              <TextInput
                style={inputStyle}
                placeholder={`Device ${field}`}
                placeholderTextColor={colors.gray[400]}
                value={form[field]}
                onChangeText={(v) => update(field, v)}
                keyboardType={field === "imei" ? "number-pad" : "default"}
                maxLength={field === "imei" ? 15 : undefined}
              />
            </View>
          ))}

          <View style={{ marginBottom: spacing[4] }}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Location Found</Text>
            <TextInput
              style={inputStyle}
              placeholder="Where did you find it?"
              placeholderTextColor={colors.gray[400]}
              value={form.location}
              onChangeText={(v) => update("location", v)}
            />
          </View>

          <View style={{ marginBottom: spacing[4] }}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Description *</Text>
            <TextInput
              style={[inputStyle, { minHeight: 100, textAlignVertical: "top" }]}
              placeholder="Describe the device and circumstances..."
              placeholderTextColor={colors.gray[400]}
              value={form.description}
              onChangeText={(v) => update("description", v)}
              multiline
            />
          </View>

          {error && (
            <View style={{ marginBottom: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !form.description.trim()}
            style={{
              backgroundColor: loading || !form.description.trim() ? colors.gray[300] : themeColors.green,
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              flexDirection: "row", gap: spacing[2],
            }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="send-outline" size={20} color="#fff" />}
            <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
              {loading ? "Submitting..." : "Submit Report"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
