import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../src/contexts/ThemeContext";
import api from "../../src/api/client";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await api.post("/api/auth/request-password-reset", { email: email.trim() });
      setSent(true);
    } catch (e: any) {
      setError(e?.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: spacing[6] }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            position: "absolute",
            top: spacing[4], left: spacing[6],
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: "rgba(255,255,255,0.2)",
            justifyContent: "center", alignItems: "center",
          }}
        >
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={{ alignItems: "center", marginBottom: spacing[8] }}>
          <Ionicons name="key-outline" size={56} color="#fff" />
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff", marginTop: spacing[3] }}>
            Reset Password
          </Text>
          <Text style={{ fontSize: fontSize.base, color: "rgba(255,255,255,0.8)", marginTop: spacing[1], textAlign: "center" }}>
            Enter your email and we'll send you a reset link
          </Text>
        </View>

        <View style={{ backgroundColor: colors.white, borderRadius: borderRadius.xl, padding: spacing[6] }}>
          {sent ? (
            <View style={{ alignItems: "center", paddingVertical: spacing[4] }}>
              <Ionicons name="checkmark-circle" size={64} color={themeColors.green} />
              <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: colors.gray[800], marginTop: spacing[3], textAlign: "center" }}>
                Check your email
              </Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing[2], textAlign: "center" }}>
                We've sent a password reset link to {email}
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/(auth)/login")}
                style={{
                  marginTop: spacing[6],
                  backgroundColor: colors.primary[600],
                  borderRadius: borderRadius.lg,
                  height: 48,
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Email</Text>
              <View style={{
                flexDirection: "row", alignItems: "center",
                borderWidth: 1, borderColor: colors.gray[300],
                borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48,
              }}>
                <Ionicons name="mail-outline" size={20} color={colors.gray[400]} />
                <TextInput
                  style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.gray[400]}
                  value={email} onChangeText={setEmail}
                  keyboardType="email-address" autoCapitalize="none"
                />
              </View>

              {error && (
                <View style={{ marginTop: spacing[3], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
                  <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
                </View>
              )}

              <TouchableOpacity
                onPress={handleSend}
                disabled={loading || !email.trim()}
                style={{
                  backgroundColor: loading || !email.trim() ? colors.gray[300] : colors.primary[600],
                  borderRadius: borderRadius.lg, height: 48,
                  justifyContent: "center", alignItems: "center",
                  marginTop: spacing[5], flexDirection: "row", gap: spacing[2],
                }}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="send-outline" size={20} color="#fff" />}
                <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
