import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async () => {
    const { currentPassword, newPassword, confirmPassword } = form;
    if (!currentPassword) { setError("Current password is required."); return; }
    if (newPassword.length < 6) { setError("New password must be at least 6 characters."); return; }
    if (newPassword !== confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    setError(null);
    try {
      await api.put("/api/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      Alert.alert("Success", "Password changed successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      setError(e?.message || "Failed to change password.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4],
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Change Password" onBack={() => router.back()} />
      <View style={{ padding: spacing[4] }}>
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <View style={{ alignItems: "center", marginBottom: spacing[6] }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary[600] + "15", justifyContent: "center", alignItems: "center" }}>
              <Ionicons name="lock-closed-outline" size={32} color={colors.primary[600]} />
            </View>
            <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginTop: spacing[3] }}>Change Password</Text>
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Current Password</Text>
          <View style={inputStyle}>
            <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
            <TextInput
              style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              value={form.currentPassword}
              onChangeText={(v) => update("currentPassword", v)}
              secureTextEntry={!showPassword}
              placeholder="Current password"
              placeholderTextColor={colors.gray[400]}
            />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>New Password</Text>
          <View style={inputStyle}>
            <Ionicons name="lock-open-outline" size={20} color={colors.gray[400]} />
            <TextInput
              style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              value={form.newPassword}
              onChangeText={(v) => update("newPassword", v)}
              secureTextEntry={!showPassword}
              placeholder="Min. 6 characters"
              placeholderTextColor={colors.gray[400]}
            />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Confirm New Password</Text>
          <View style={inputStyle}>
            <Ionicons name="lock-open-outline" size={20} color={colors.gray[400]} />
            <TextInput
              style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              value={form.confirmPassword}
              onChangeText={(v) => update("confirmPassword", v)}
              secureTextEntry={!showPassword}
              placeholder="Confirm new password"
              placeholderTextColor={colors.gray[400]}
            />
          </View>

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={{ flexDirection: "row", alignItems: "center", gap: spacing[2], marginBottom: spacing[4] }}
          >
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.gray[500]} />
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{showPassword ? "Hide" : "Show"} passwords</Text>
          </TouchableOpacity>

          {error && (
            <View style={{ marginBottom: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !form.currentPassword || !form.newPassword || !form.confirmPassword}
            style={{
              backgroundColor: loading || !form.currentPassword || !form.newPassword || !form.confirmPassword ? colors.gray[300] : colors.primary[600],
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              flexDirection: "row", gap: spacing[2],
            }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="save-outline" size={20} color="#fff" />}
            <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
              {loading ? "Updating..." : "Update Password"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
