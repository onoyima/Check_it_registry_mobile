import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function NewTransferScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
  const [deviceIdentifier, setDeviceIdentifier] = useState(deviceId || "");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!deviceIdentifier.trim()) { setError("Device ID or IMEI is required."); return; }
    if (!recipientEmail.trim()) { setError("Recipient email is required."); return; }
    setLoading(true);
    setError(null);
    try {
      await api.post("/api/device-transfer/initiate", {
        device_id: deviceIdentifier.trim(),
        to_email: recipientEmail.trim(),
      });
      Alert.alert("Sent", "Transfer request sent successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      setError(e?.message || "Failed to send transfer request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Transfer Device" onBack={() => router.back()} />
      <View style={{ padding: spacing[4] }}>
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <View style={{ alignItems: "center", marginBottom: spacing[6] }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.blue + "15", justifyContent: "center", alignItems: "center" }}>
              <Ionicons name="swap-horizontal-outline" size={32} color={themeColors.blue} />
            </View>
            <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginTop: spacing[3] }}>Transfer Ownership</Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], textAlign: "center", marginTop: spacing[1] }}>
              Transfer device to another user
            </Text>
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Device ID or IMEI</Text>
          <View style={{ flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4] }}>
            <Ionicons name="phone-portrait-outline" size={20} color={colors.gray[400]} />
            <TextInput
              style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="Enter device ID or IMEI"
              placeholderTextColor={colors.gray[400]}
              value={deviceIdentifier}
              onChangeText={setDeviceIdentifier}
            />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Recipient Email</Text>
          <View style={{ flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4] }}>
            <Ionicons name="mail-outline" size={20} color={colors.gray[400]} />
            <TextInput
              style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="Enter recipient's email"
              placeholderTextColor={colors.gray[400]}
              value={recipientEmail}
              onChangeText={setRecipientEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {error && (
            <View style={{ marginBottom: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !deviceIdentifier.trim() || !recipientEmail.trim()}
            style={{
              backgroundColor: loading || !deviceIdentifier.trim() || !recipientEmail.trim() ? colors.gray[300] : themeColors.blue,
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              flexDirection: "row", gap: spacing[2],
            }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="send-outline" size={20} color="#fff" />}
            <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
              {loading ? "Sending..." : "Send Transfer Request"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
