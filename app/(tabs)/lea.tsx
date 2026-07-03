import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

export default function LEATabScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const links = [
    { label: "Dashboard", icon: "grid-outline", route: "/lea" },
    { label: "Active Cases", icon: "folder-open-outline", route: "/lea/cases" },
    { label: "Search Devices", icon: "search-outline", route: "/search" },
    { label: "Found Devices", icon: "location-outline", route: "/reports/found" },
    { label: "Reports", icon: "flag-outline", route: "/reports" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }}>
        <View style={{ backgroundColor: themeColors.blue, padding: spacing[6] }}>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>LEA Portal</Text>
          <Text style={{ fontSize: fontSize.base, color: "rgba(255,255,255,0.8)", marginTop: spacing[1] }}>Law enforcement operations</Text>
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
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: themeColors.blue + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={link.icon as any} size={20} color={themeColors.blue} />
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
