import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import api from "../../src/api/client";
import { Card, Badge, EmptyState, LoadingScreen } from "../../src/components";
import { spacing, fontSize, borderRadius } from "../../src/constants/theme";
import { useTheme } from "../../src/contexts/ThemeContext";
import type { User } from "../../src/types";
import { withProtectedRoute } from "../../src/components/ProtectedRoute";

function UserManagementScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<User[]>("/api/user-management/users");
      setUsers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to load users.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchUsers(); }, [fetchUsers]));
  const onRefresh = () => { setRefreshing(true); fetchUsers(); };

  const filtered = users.filter(
    (u) => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && !refreshing) return <LoadingScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "700", color: "#fff", flex: 1 }}>User Management</Text>
          <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: fontSize.sm }}>{users.length}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.2)", borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 40, marginTop: spacing[4] }}>
          <Ionicons name="search" size={18} color="rgba(255,255,255,0.7)" />
          <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.sm, color: "#fff" }}
            placeholder="Search users..." placeholderTextColor="rgba(255,255,255,0.5)" value={search} onChangeText={setSearch} />
        </View>
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchUsers(); }} />
      ) : filtered.length === 0 ? (
        <EmptyState icon="people-outline" title={search ? "No results" : "No users"} message={search ? "Try a different search" : "No users registered"} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: spacing[3] }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3] }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary[600] + "15", justifyContent: "center", alignItems: "center" }}>
                  <Ionicons name="person" size={22} color={colors.primary[600]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize.base, fontWeight: "600", color: colors.gray[900] }}>{item.name}</Text>
                  <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>{item.email}</Text>
                  <View style={{ flexDirection: "row", gap: spacing[2], marginTop: spacing[1] }}>
                    <Badge variant={item.role === "admin" ? "error" : item.role === "lea" ? "warning" : "success"}>
                      {item.role || "user"}
                    </Badge>
                  </View>
                </View>
              </View>
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
}

export default withProtectedRoute(UserManagementScreen, ['admin']);
