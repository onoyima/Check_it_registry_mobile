import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router, Redirect } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { colors, fontSize } from '../../src/constants/theme';

export default function BusinessDashboardScreen() {
  const { user } = useAuth();

  if (user?.role !== 'business' && user?.role !== 'admin') return <Redirect href="/(tabs)/dashboard" />;

  const links = [
    { title: 'My Listings', route: '/business/listings', icon: '🏪' },
    { title: 'Create Listing', route: '/marketplace/create', icon: '➕' },
    { title: 'Seller Orders', route: '/business/seller-orders', icon: '📦' },
    { title: 'Buyer Orders', route: '/business/buyer-orders', icon: '🛒' },
    { title: 'Payout Settings', route: '/business/payout-settings', icon: '💵' },
    { title: 'Payout Settings', route: '/business/payout-settings', icon: '⚙️' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Business Dashboard" subtitle={user?.email} />
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {links.map((link) => (
            <TouchableOpacity
              key={link.route}
              onPress={() => router.push(link.route as any)}
              style={{
                width: '47%',
                backgroundColor: colors.white,
                padding: 20,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <Text style={{ fontSize: 28, marginBottom: 8 }}>{link.icon}</Text>
              <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[800] }}>{link.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
