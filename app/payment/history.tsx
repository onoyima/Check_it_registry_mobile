import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, EmptyState, LoadingScreen } from "../../src/components";
import { themeColors, spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import type { Transaction } from "../../src/types";

export default function PaymentHistoryScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Transaction[]>("/api/payments/history");
      setTransactions(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to load payment history.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchTransactions(); }, [fetchTransactions]));

  const onRefresh = () => { setRefreshing(true); fetchTransactions(); };

  if (loading && !refreshing) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff" }}>Payment History</Text>
        </View>
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchTransactions(); }} />
      ) : transactions.length === 0 ? (
        <EmptyState icon="card-outline" title="No transactions" message="You haven't made any payments yet" />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: spacing[3] }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: (item.status === "completed" ? themeColors.green : themeColors.yellow) + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name={item.status === "completed" ? "checkmark-circle-outline" : "time-outline"} size={22} color={item.status === "completed" ? themeColors.green : themeColors.yellow} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>
                    {item.type === "deposit" ? "Deposit Payment" : item.type === "full" ? "Full Payment" : "Payment"}
                  </Text>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>
                    {item.created_at ? new Date(item.created_at).toLocaleDateString() : ""}
                  </Text>
                  <Badge variant={item.status === "completed" ? "success" : "warning"} style={{ marginTop: spacing[1], alignSelf: "flex-start" }}>
                    {item.status}
                  </Badge>
                </View>
                <Text style={{ fontSize: fontSize.lg, fontWeight: "700", color: colors.gray[900] }}>
                  GH₵ {Number(item.amount).toLocaleString()}
                </Text>
              </View>
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
}
