import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, EmptyState } from "../../src/components";
import { spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import type { Device } from "../../src/types";

export default function SearchScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await api.get<Device[]>(`/api/search/devices?q=${encodeURIComponent(query.trim())}`);
      setResults(Array.isArray(data) ? data : []);
    } catch (_) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff", flex: 1 }}>Search</Text>
        </View>
        <View style={{
          flexDirection: "row", alignItems: "center", marginTop: spacing[4],
          backgroundColor: "rgba(255,255,255,0.2)", borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 44,
        }}>
          <TextInput
            style={{ flex: 1, fontSize: fontSize.base, color: "#fff" }}
            placeholder="Search devices by IMEI, brand, model..."
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={query} onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity onPress={handleSearch}>
            <Ionicons name="search" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1, padding: spacing[4] }}>
        {loading ? (
          <View style={{ alignItems: "center", marginTop: spacing[8] }}>
            <ActivityIndicator size="large" color={colors.primary[600]} />
          </View>
        ) : searched && results.length === 0 ? (
          <EmptyState icon="search-outline" title="No results" message={`No devices found for "${query}"`} />
        ) : results.length > 0 ? (
          <FlatList
            data={results}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => router.push(`/device/${item.id}`)}>
                <Card style={{ marginBottom: spacing[3] }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>
                        {item.brand} {item.model}
                      </Text>
                      {item.imei && <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }}>IMEI: {item.imei}</Text>}
                      <View style={{ flexDirection: "row", gap: spacing[2], marginTop: spacing[2] }}>
                        <Badge variant={item.status === "lost" || item.status === "stolen" ? "error" : item.status === "found" ? "warning" : "success"}>
                          {item.status}
                        </Badge>
                        {item.is_verified && <Badge variant="success">Verified</Badge>}
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
                  </View>
                </Card>
              </TouchableOpacity>
            )}
          />
        ) : searched ? null : (
          <View style={{ alignItems: "center", marginTop: spacing[12] }}>
            <Ionicons name="search-outline" size={64} color={colors.gray[300]} />
            <Text style={{ fontSize: fontSize.base, color: colors.gray[400], marginTop: spacing[4] }}>
              Enter a search term to find devices
            </Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[400], marginTop: spacing[1] }}>
              Search by IMEI, brand, or model
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
