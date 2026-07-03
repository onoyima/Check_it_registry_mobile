import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader } from "../../src/components";
import { spacing, fontSize, borderRadius, themeColors } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

const reportTypes = [
  { value: "lost", label: "Lost", icon: "search-outline", color: themeColors.yellow },
  { value: "stolen", label: "Stolen", icon: "warning-outline", color: themeColors.red },
  { value: "found", label: "Found", icon: "location-outline", color: themeColors.green },
];

export default function CreateReportScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
  const [type, setType] = useState("");
  const [imei, setImei] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!type) { setError("Please select a report type."); return; }
    if (!imei.trim() && !deviceId) { setError("IMEI is required."); return; }
    if (!description.trim()) { setError("Please provide a description."); return; }
    setLoading(true);
    setError(null);
    try {
      const endpoint = type === "found" ? "/api/found-device/report" : "/api/report-management";
      await api.post(endpoint, { type, imei: imei.trim(), description: description.trim(), device_id: deviceId ? Number(deviceId) : undefined });
      Alert.alert("Submitted", "Your report has been submitted successfully.", [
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
    color: colors.gray[900], marginTop: spacing[1],
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Create Report" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing[4] }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[3] }}>Report Type</Text>
          <View style={{ flexDirection: "row", gap: spacing[3], marginBottom: spacing[4] }}>
            {reportTypes.map((t) => (
              <TouchableOpacity
                key={t.value}
                onPress={() => setType(t.value)}
                style={{
                  flex: 1, padding: spacing[4], borderRadius: borderRadius.lg,
                  alignItems: "center", gap: spacing[2],
                  backgroundColor: type === t.value ? t.color + "15" : colors.gray[100],
                  borderWidth: 2, borderColor: type === t.value ? t.color : "transparent",
                }}
              >
                <Ionicons name={t.icon as any} size={28} color={type === t.value ? t.color : colors.gray[400]} />
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: type === t.value ? t.color : colors.gray[600] }}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>
            {type === "found" ? "Device IMEI (if known)" : "Device IMEI *"}
          </Text>
          <TextInput
            style={inputStyle}
            placeholder="Enter IMEI number"
            placeholderTextColor={colors.gray[400]}
            value={imei}
            onChangeText={setImei}
            keyboardType="number-pad"
            maxLength={15}
          />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginTop: spacing[4], marginBottom: spacing[1] }}>Description *</Text>
          <TextInput
            style={[inputStyle, { minHeight: 100, textAlignVertical: "top" }]}
            placeholder="Describe what happened..."
            placeholderTextColor={colors.gray[400]}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {error && (
            <View style={{ marginTop: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !type || !description.trim()}
            style={{
              backgroundColor: loading || !type || !description.trim() ? colors.gray[300] : colors.primary[600],
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              marginTop: spacing[6], flexDirection: "row", gap: spacing[2],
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
