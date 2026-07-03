import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function CheckoutScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { listingId, amount, deposit } = useLocalSearchParams<{ listingId: string; amount: string; deposit: string }>();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalAmount = deposit && amount ? (Number(amount) * 0.1).toFixed(2) : amount || "0";

  const handlePay = async () => {
    if (!phone.trim()) { setError("Phone number is required."); return; }
    setLoading(true);
    setError(null);
    try {
      await api.post("/api/payments/initiate", {
        listing_id: listingId ? Number(listingId) : undefined,
        amount: Number(finalAmount),
        phone: phone.trim(),
        type: deposit ? "deposit" : "full",
      });
      Alert.alert("Payment Initiated", "Check your phone to complete the payment.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      setError(e?.message || "Payment failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title={deposit ? "Pay Deposit" : "Checkout"} onBack={() => router.back()} />
      <View style={{ padding: spacing[4] }}>
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <View style={{ alignItems: "center", marginBottom: spacing[6] }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: themeColors.green + "15", justifyContent: "center", alignItems: "center" }}>
              <Ionicons name="card-outline" size={32} color={themeColors.green} />
            </View>
            <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: colors.primary[600], marginTop: spacing[3] }}>
              GH₵ {Number(finalAmount).toLocaleString()}
            </Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing[1] }}>
              {deposit ? "10% deposit required" : "Full payment"}
            </Text>
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Mobile Money Number</Text>
          <View style={{ flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48 }}>
            <Ionicons name="phone-portrait-outline" size={20} color={colors.gray[400]} />
            <TextInput
              style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="0XX XXX XXXX"
              placeholderTextColor={colors.gray[400]}
              value={phone} onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          {error && (
            <View style={{ marginTop: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handlePay}
            disabled={loading || !phone.trim()}
            style={{
              backgroundColor: loading || !phone.trim() ? colors.gray[300] : themeColors.green,
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              marginTop: spacing[6], flexDirection: "row", gap: spacing[2],
            }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />}
            <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
              {loading ? "Processing..." : `Pay GH₵ ${Number(finalAmount).toLocaleString()}`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
