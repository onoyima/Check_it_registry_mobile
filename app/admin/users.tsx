import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, fontSize } from '../../src/constants/theme';
import { User } from '../../src/types';

export default function AdminUserManagementScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get<{ users: User[] }>('/admin-dashboard/users');
      setUsers(res.users || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    Alert.alert('Change Role', `Set user to ${newRole}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            await api.put(`/admin-portal/users/${userId}/role`, { role: newRole });
            fetchUsers();
          } catch (err: any) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const roleColors: Record<string, string> = {
    admin: colors.red[500],
    lea: colors.blue[500],
    business: colors.purple[500],
    user: colors.primary[500],
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="User Management" subtitle={`${users.length} user(s)`} />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : users.length === 0 ? (
          <EmptyState icon="👥" title="No users" description="No users registered yet" />
        ) : (
          users.map((u) => (
            <TouchableOpacity
              key={u.id}
              onPress={() => {
                Alert.alert('Change Role', `Current role: ${u.role}\n\nSelect new role:`, [
                  { text: 'Admin', onPress: () => handleRoleChange(u.id, 'admin') },
                  { text: 'LEA', onPress: () => handleRoleChange(u.id, 'lea') },
                  { text: 'Business', onPress: () => handleRoleChange(u.id, 'business') },
                  { text: 'User', onPress: () => handleRoleChange(u.id, 'user') },
                  { text: 'Cancel', style: 'cancel' },
                ]);
              }}
              style={{
                backgroundColor: colors.white,
                padding: 14,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{u.name}</Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[400] }}>{u.email}</Text>
                </View>
                <Badge label={u.role} color={roleColors[u.role] || colors.gray[500]} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
