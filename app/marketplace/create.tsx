import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { ScreenHeader } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function CreateListingScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [form, setForm] = useState({
    device_id: "", title: "", description: "", price: "", condition: "good",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const conditions = ["new", "excellent", "good", "fair", "poor"];

  const handleSubmit = async () => {
    if (!form.device_id.trim()) { setError("Device ID is required."); return; }
    if (!form.title.trim()) { setError("Title is required."); return; }
    if (!form.price.trim()) { setError("Price is required."); return; }
    setLoading(true);
    setError(null);
    try {
      await api.post("/api/marketplace", {
        device_id: Number(form.device_id),
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        condition: form.condition,
      });
      Alert.alert("Listed", "Your device is now listed on the marketplace.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      setError(e?.message || "Failed to create listing.");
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
      <ScreenHeader title="Create Listing" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing[4] }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginBottom: spacing[1] }}>Device ID *</Text>
          <TextInput style={inputStyle} placeholder="Enter device ID" placeholderTextColor={colors.gray[400]}
            value={form.device_id} onChangeText={(v) => update("device_id", v)} keyboardType="number-pad" />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginTop: spacing[4], marginBottom: spacing[1] }}>Title *</Text>
          <TextInput style={inputStyle} placeholder="e.g. Samsung Galaxy S24 Ultra" placeholderTextColor={colors.gray[400]}
            value={form.title} onChangeText={(v) => update("title", v)} />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginTop: spacing[4], marginBottom: spacing[1] }}>Description</Text>
          <TextInput style={[inputStyle, { minHeight: 80, textAlignVertical: "top" }]} placeholder="Describe the device condition, accessories, etc."
            placeholderTextColor={colors.gray[400]} value={form.description} onChangeText={(v) => update("description", v)} multiline />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginTop: spacing[4], marginBottom: spacing[1] }}>Price (GH₵) *</Text>
          <TextInput style={inputStyle} placeholder="e.g. 2500" placeholderTextColor={colors.gray[400]}
            value={form.price} onChangeText={(v) => update("price", v)} keyboardType="decimal-pad" />

          <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: colors.gray[700], marginTop: spacing[4], marginBottom: spacing[2] }}>Condition</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing[2] }}>
            {conditions.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => update("condition", c)}
                style={{
                  paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: borderRadius.full,
                  backgroundColor: form.condition === c ? colors.primary[600] : colors.gray[100],
                }}
              >
                <Text style={{ fontSize: fontSize.sm, fontWeight: "500", color: form.condition === c ? "#fff" : colors.gray[600], textTransform: "capitalize" }}>
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error && (
            <View style={{ marginTop: spacing[4], padding: spacing[3], backgroundColor: "#FEF2F2", borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading || !form.device_id.trim() || !form.title.trim() || !form.price.trim()}
            style={{
              backgroundColor: loading || !form.device_id.trim() || !form.title.trim() || !form.price.trim() ? colors.gray[300] : themeColors.purple || colors.primary[600],
              borderRadius: borderRadius.lg, height: 48, justifyContent: "center", alignItems: "center",
              marginTop: spacing[6], flexDirection: "row", gap: spacing[2],
            }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="pricetag-outline" size={20} color="#fff" />}
            <Text style={{ color: "#fff", fontSize: fontSize.base, fontWeight: "600" }}>
              {loading ? "Creating..." : "List for Sale"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
