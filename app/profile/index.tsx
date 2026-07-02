import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function ProfileScreen() {
  const { user } = useAuth();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 }}>Profile</Text>
      </View>

      <View style={{ padding: 16 }}>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 36, color: '#059669' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: '600', color: '#111827', marginTop: 12 }}>{user?.name}</Text>
          <Text style={{ fontSize: 14, color: '#6b7280' }}>{user?.email}</Text>
          <View style={{ backgroundColor: '#d1fae5', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 8 }}>
            <Text style={{ color: '#059669', fontWeight: '600', textTransform: 'capitalize' }}>{user?.role}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
