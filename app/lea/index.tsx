import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router, Redirect } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function LEAPortalScreen() {
  const { user } = useAuth();

  if (user?.role !== 'lea' && user?.role !== 'admin') return <Redirect href="/(tabs)/dashboard" />;

  const leaLinks = [
    { title: 'Case Management', route: '/lea/cases' },
    { title: 'Alerts', route: '/lea/alerts' },
    { title: 'Device Search', route: '/lea/search' },
    { title: 'Recovery Coordination', route: '/lea/recovery' },
    { title: 'Communication Log', route: '/lea/communication' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 }}>LEA Portal</Text>
      </View>

      <View style={{ padding: 16 }}>
        {leaLinks.map((link) => (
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
