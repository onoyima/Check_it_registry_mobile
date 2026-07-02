import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router, Redirect } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function AdminDashboardScreen() {
  const { user } = useAuth();

  if (user?.role !== 'admin') return <Redirect href="/(tabs)/dashboard" />;

  const adminLinks = [
    { title: 'Device Management', route: '/admin/devices' },
    { title: 'User Management', route: '/admin/users' },
    { title: 'Report Management', route: '/admin/reports' },
    { title: 'LEA Management', route: '/admin/lea' },
    { title: 'System Settings', route: '/admin/settings' },
    { title: 'Audit Trail', route: '/admin/audit' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 }}>Admin Dashboard</Text>
      </View>

      <View style={{ padding: 16 }}>
        {adminLinks.map((link) => (
          <TouchableOpacity
            key={link.route}
            style={{ backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb' }}
            onPress={() => router.push(link.route as any)}
          >
            <Text style={{ fontSize: 15, fontWeight: '500', color: '#111827' }}>{link.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
