import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function AdminTabScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const links = [
    { label: "Dashboard", icon: "grid-outline", route: "/admin" },
    { label: "Manage Devices", icon: "phone-portrait-outline", route: "/admin/devices/index" },
    { label: "User Management", icon: "people-outline", route: "/admin/users" },
    { label: "Reports", icon: "flag-outline", route: "/admin/reports/index" },
    { label: "Revenue Settings", icon: "cash-outline", route: "/admin/revenue" },
    { label: "Fraud Alerts", icon: "warning-outline", route: "/admin/fraud-alerts" },
    { label: "Analytics", icon: "bar-chart-outline", route: "/admin/analytics" },
    { label: "Audit Trail", icon: "document-text-outline", route: "/admin/audit-trail" },
    { label: "System Settings", icon: "settings-outline", route: "/admin/system" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }}>
        <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Admin Panel</Text>
          <Text style={{ fontSize: fontSize.base, color: "rgba(255,255,255,0.8)", marginTop: spacing[1] }}>System management</Text>
        </View>
        <View style={{ padding: spacing[4] }}>
          <View style={{ backgroundColor: isDark ? colors.gray[800] : "#fff", borderRadius: borderRadius.xl, overflow: "hidden" }}>
            {links.map((link, idx) => (
              <TouchableOpacity
                key={link.label}
                onPress={() => router.push(link.route)}
                style={{
                  flexDirection: "row", alignItems: "center", padding: spacing[4],
                  borderBottomWidth: idx < links.length - 1 ? 1 : 0, borderBottomColor: colors.gray[100],
                }}
              >
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary[600] + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={link.icon as any} size={20} color={colors.primary[600]} />
                </View>
                <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, fontWeight: "500", color: colors.gray[800] }}>
                  {link.label}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
