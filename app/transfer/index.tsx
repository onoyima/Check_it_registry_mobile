import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, EmptyState, LoadingScreen } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";

interface TransferRequest {
  id: number;
  transfer_code?: string;
  device_id: number;
  from_user_id: number;
  to_user_id: number;
  status: string;
  created_at: string;
  device?: { brand: string; model: string; imei: string };
  from_user?: { name: string };
  to_user?: { name: string };
}

export default function TransferScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [transfers, setTransfers] = useState<TransferRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"sent" | "received">("received");

  const fetchTransfers = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<TransferRequest[]>(`/api/device-transfer/my-transfers?type=${tab}`);
      setTransfers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to load transfers.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tab]);

  useFocusEffect(useCallback(() => { setLoading(true); fetchTransfers(); }, [fetchTransfers]));

  const onRefresh = () => { setRefreshing(true); fetchTransfers(); };

  const handleAction = async (item: TransferRequest, action: "approved" | "rejected") => {
    try {
      await api.post(action === "approved" ? '/api/device-transfer/complete' : '/api/device-transfer/reject', { transferCode: item.transfer_code });
      fetchTransfers();
    } catch (e: any) {
      Alert.alert("Error", e?.message || `Failed to ${action} transfer.`);
    }
  };

  if (loading && !refreshing) return <LoadingScreen />;

  const tabs = [
    { key: "received" as const, label: "Received" },
    { key: "sent" as const, label: "Sent" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Transfers</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/transfer/new")}
            style={{ backgroundColor: "rgba(255,255,255,0.2)", borderRadius: borderRadius.lg, padding: spacing[2] }}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flexDirection: "row", paddingHorizontal: spacing[4], paddingVertical: spacing[3], gap: spacing[2] }}>
        {tabs.map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => setTab(t.key)}
            style={{
              flex: 1, paddingVertical: spacing[2], borderRadius: borderRadius.full,
              backgroundColor: tab === t.key ? colors.primary[600] : colors.gray[200],
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: tab === t.key ? "#fff" : colors.gray[600] }}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchTransfers(); }} />
      ) : transfers.length === 0 ? (
        <EmptyState icon="swap-horizontal-outline" title="No transfers" message={tab === "received" ? "No one has transferred a device to you yet" : "You haven't sent any transfer requests"} actionLabel="New Transfer" onAction={() => router.push("/transfer/new")} />
      ) : (
        <FlatList
          data={transfers}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: spacing[3] }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: colors.blue + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name="swap-horizontal-outline" size={22} color={themeColors.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>
                    {item.device ? `${item.device.brand} ${item.device.model}` : `Device #${item.device_id}`}
                  </Text>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>
                    {tab === "received" ? `From: ${item.from_user?.name || "Unknown"}` : `To: ${item.to_user?.name || "Unknown"}`}
                  </Text>
                  <Badge variant={item.status === "approved" ? "success" : item.status === "rejected" ? "error" : "warning"} style={{ marginTop: spacing[1], alignSelf: "flex-start" }}>
                    {item.status}
                  </Badge>
                </View>
              </View>
              {tab === "received" && item.status === "pending" && (
                <View style={{ flexDirection: "row", gap: spacing[2], marginTop: spacing[3] }}>
                  <TouchableOpacity
                    onPress={() => handleAction(item, "approved")}
                    style={{ flex: 1, backgroundColor: themeColors.green, borderRadius: borderRadius.lg, padding: spacing[2], alignItems: "center" }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.sm }}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleAction(item, "rejected")}
                    style={{ flex: 1, backgroundColor: themeColors.red, borderRadius: borderRadius.lg, padding: spacing[2], alignItems: "center" }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.sm }}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
}
