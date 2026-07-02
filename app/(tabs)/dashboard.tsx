import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function DashboardScreen() {
  const { user, logout } = useAuth();

  const quickActions = [
    { title: 'Register Device', route: '/device/register', color: '#059669' },
    { title: 'Check Device', route: '/device/check', color: '#3b82f6' },
    { title: 'Report Incident', route: '/reports/new', color: '#ef4444' },
    { title: 'Browse Marketplace', route: '/(tabs)/marketplace', color: '#8b5cf6' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ backgroundColor: '#059669', padding: 24, paddingTop: 60 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#fff' }}>
          Welcome, {user?.name || 'User'}
        </Text>
        <Text style={{ color: '#a7f3d0', marginTop: 4 }}>
          {user?.role?.toUpperCase()} • {user?.email}
        </Text>
      </View>

      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 12 }}>
          Quick Actions
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.title}
              onPress={() => router.push(action.route as any)}
              style={{
                width: '47%',
                backgroundColor: action.color,
                padding: 20,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
                {action.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={logout}
          style={{
            marginTop: 32,
            backgroundColor: '#fff',
            padding: 16,
            borderRadius: 10,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#e5e7eb',
          }}
        >
          <Text style={{ color: '#ef4444', fontSize: 16, fontWeight: '600' }}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
