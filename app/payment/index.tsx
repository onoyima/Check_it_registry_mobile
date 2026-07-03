import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function PaymentScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Payments</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing[4] }}>
        <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, overflow: "hidden" }}>
          <TouchableOpacity
            onPress={() => router.push("/payment/history")}
            style={{ flexDirection: "row", alignItems: "center", padding: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: themeColors.blue + "15", justifyContent: "center", alignItems: "center" }}>
              <Ionicons name="time-outline" size={20} color={themeColors.blue} />
            </View>
            <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, fontWeight: "500", color: colors.gray[800] }}>Payment History</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("/payment/checkout")}
            style={{ flexDirection: "row", alignItems: "center", padding: spacing[4] }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: themeColors.green + "15", justifyContent: "center", alignItems: "center" }}>
              <Ionicons name="card-outline" size={20} color={themeColors.green} />
            </View>
            <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, fontWeight: "500", color: colors.gray[800] }}>Make Payment</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
