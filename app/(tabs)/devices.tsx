import { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, EmptyState, LoadingScreen } from "../../src/components";
import { spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import type { Device } from "../../src/types";

export default function DevicesScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchDevices = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Device[]>("/api/device-management");
      setDevices(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to load devices.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchDevices();
    }, [fetchDevices])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDevices();
  };

  const filtered = devices.filter(
    (d) =>
      d.brand?.toLowerCase().includes(search.toLowerCase()) ||
      d.model?.toLowerCase().includes(search.toLowerCase()) ||
      d.imei?.includes(search)
  );

  if (loading && !refreshing) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>My Devices</Text>
          <TouchableOpacity
            onPress={() => router.push("/device/register")}
            style={{ backgroundColor: "rgba(255,255,255,0.2)", borderRadius: borderRadius.lg, padding: spacing[2] }}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={{
          flexDirection: "row", alignItems: "center",
          backgroundColor: "rgba(255,255,255,0.2)", borderRadius: borderRadius.lg,
          paddingHorizontal: spacing[4], height: 40, marginTop: spacing[4],
        }}>
          <Ionicons name="search" size={18} color="rgba(255,255,255,0.7)" />
          <TextInput
            style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.sm, color: "#fff" }}
            placeholder="Search brand, model or IMEI"
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {error && !refreshing ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Error"
          message={error}
          actionLabel="Retry"
          onAction={() => { setLoading(true); fetchDevices(); }}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="phone-portrait-outline"
          title={search ? "No results" : "No devices yet"}
          message={search ? "Try a different search term" : "Register your first device to get started"}
          actionLabel={search ? undefined : "Register Device"}
          onAction={search ? undefined : () => router.push("/device/register")}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/device/${item.id}`)}>
              <Card style={{ marginBottom: spacing[3] }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>
                      {item.brand} {item.model}
                    </Text>
                    {item.imei && (
                      <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }}>IMEI: {item.imei}</Text>
                    )}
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
      )}
    </SafeAreaView>
  );
}
