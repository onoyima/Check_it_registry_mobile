import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { colors, fontSize } from '../../src/constants/theme';

const menuItems = [
  { title: 'Profile', route: '/profile', icon: '👤' },
  { title: 'Notifications', route: '/notifications', icon: '🔔' },
  { title: 'Search Device', route: '/search', icon: '🔍' },
  { title: 'Device Transfer', route: '/transfer', icon: '↔️' },
  { title: 'Bulk Upload', route: '/device/bulk-register', icon: '📤' },
  { title: 'My Reports', route: '/reports', icon: '📋' },
  { title: 'Transaction History', route: '/payment/transactions', icon: '💳' },
  { title: 'Cart', route: '/marketplace/cart', icon: '🛒' },
  { title: 'Marketplace Inbox', route: '/marketplace/inbox', icon: '💬' },
  { title: 'Settings', route: '/settings', icon: '⚙️' },
  { title: 'Privacy Policy', route: '/privacy', icon: '🔒' },
];

export default function MoreScreen() {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: colors.primary[600] }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: colors.white }}>More</Text>
      </View>

      <View style={{ padding: 16 }}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.route}
            onPress={() => router.push(item.route as any)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.white,
              padding: 16,
              borderRadius: 12,
              marginBottom: 8,
              borderWidth: 1,
              borderColor: colors.gray[200],
            }}
          >
            <Text style={{ fontSize: 22, marginRight: 12 }}>{item.icon}</Text>
            <Text style={{ fontSize: 15, color: colors.gray[800], fontWeight: '500' }}>{item.title}</Text>
          </TouchableOpacity>
        ))}

        {user?.role === 'business' && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: 16, marginBottom: 8 }}>
              Business
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/business' as any)}
              style={{
                flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
                padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.gray[200],
              }}
            >
              <Text style={{ fontSize: 22, marginRight: 12 }}>🏪</Text>
              <Text style={{ fontSize: 15, color: colors.gray[800], fontWeight: '500' }}>Business Dashboard</Text>
            </TouchableOpacity>
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: 16, marginBottom: 8 }}>
              Admin
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/admin' as any)}
              style={{
                flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
                padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.gray[200],
              }}
            >
              <Text style={{ fontSize: 22, marginRight: 12 }}>🛡️</Text>
              <Text style={{ fontSize: 15, color: colors.gray[800], fontWeight: '500' }}>Admin Dashboard</Text>
            </TouchableOpacity>
          </>
        )}

        {(user?.role === 'lea' || user?.role === 'admin') && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: 16, marginBottom: 8 }}>
              Law Enforcement
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/lea' as any)}
              style={{
                flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
                padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.gray[200],
              }}
            >
              <Text style={{ fontSize: 22, marginRight: 12 }}>👮</Text>
              <Text style={{ fontSize: 15, color: colors.gray[800], fontWeight: '500' }}>LEA Portal</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          onPress={logout}
          style={{
            backgroundColor: colors.white,
            padding: 16,
            borderRadius: 12,
            marginTop: 24,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#fecaca',
          }}
        >
          <Text style={{ color: colors.red[500], fontSize: 16, fontWeight: '600' }}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
