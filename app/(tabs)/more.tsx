import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useCart } from '../../src/contexts/CartContext';
import { colors as themeColors, fontSize, borderRadius, spacing } from '../../src/constants/theme';

export default function MoreScreen() {
  const { user, logout } = useAuth();
  const { colors, isDark } = useTheme();
  const { itemCount } = useCart();

  const mainLinks = [
    { title: 'Profile', route: '/profile', icon: 'person-outline' },
    { title: 'Notifications', route: '/notifications', icon: 'notifications-outline' },
    { title: 'Search Device', route: '/search', icon: 'search-outline' },
    { title: 'Device Transfer', route: '/transfer', icon: 'swap-horizontal-outline' },
    { title: 'Bulk Upload', route: '/device/bulk-register', icon: 'cloud-upload-outline' },
    { title: 'My Reports', route: '/reports', icon: 'document-text-outline' },
    { title: 'NIN Verification', route: '/verify-nin', icon: 'id-card-outline' },
    { title: 'Business Verification', route: '/verify-cac', icon: 'business-outline' },
    { title: 'Device Recovery', route: '/device-recovery', icon: 'shield-checkmark-outline' },
    { title: 'Transaction History', route: '/payment/transactions', icon: 'card-outline' },
    {
      title: 'Cart',
      route: '/marketplace/cart',
      icon: 'cart-outline',
      badge: itemCount > 0 ? itemCount : undefined,
    },
    { title: 'Marketplace Inbox', route: '/marketplace/inbox', icon: 'chatbubble-ellipses-outline' },
    { title: 'Settings', route: '/settings', icon: 'settings-outline' },
    { title: 'Privacy Policy', route: '/privacy', icon: 'shield-outline' },
  ];

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : colors.white;
  const textColor = isDark ? colors.gray[100] : colors.gray[800];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: bgColor }}>
      <View style={{ padding: spacing[6], paddingTop: 60, backgroundColor: colors.primary[600] }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: colors.white }}>More</Text>
      </View>

      <View style={{ padding: spacing[4] }}>
        {mainLinks.map((item) => (
          <TouchableOpacity
            key={item.route}
            onPress={() => router.push(item.route as any)}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: cardBg, padding: spacing[4], borderRadius: 12, marginBottom: spacing[2], borderWidth: 1, borderColor: isDark ? colors.gray[700] : colors.gray[200] }}
          >
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name={item.icon as any} size={18} color={colors.gray[600]} />
            </View>
            <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: 15, color: textColor, fontWeight: '500' }}>{item.title}</Text>
            {item.badge ? (
              <View style={{ backgroundColor: colors.primary[600], borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }}>
                <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{item.badge}</Text>
              </View>
            ) : null}
            <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} style={{ marginLeft: spacing[2] }} />
          </TouchableOpacity>
        ))}

        {user?.role === 'user' && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: spacing[4], marginBottom: spacing[2] }}>Business</Text>
            <TouchableOpacity
              onPress={() => router.push('/business/register')}
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: cardBg, padding: spacing[4], borderRadius: 12, marginBottom: spacing[2], borderWidth: 1, borderColor: isDark ? colors.gray[700] : colors.gray[200] }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.yellow[50], justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="business-outline" size={18} color={colors.yellow[500]} />
              </View>
              <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: 15, color: textColor, fontWeight: '500' }}>Register as Business</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
            </TouchableOpacity>
          </>
        )}

        {user?.role === 'business' && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: spacing[4], marginBottom: spacing[2] }}>Business</Text>
            <TouchableOpacity
              onPress={() => router.push('/business' as any)}
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: cardBg, padding: spacing[4], borderRadius: 12, marginBottom: spacing[2], borderWidth: 1, borderColor: isDark ? colors.gray[700] : colors.gray[200] }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="storefront-outline" size={18} color={colors.primary[600]} />
              </View>
              <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: 15, color: textColor, fontWeight: '500' }}>Business Dashboard</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
            </TouchableOpacity>
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: spacing[4], marginBottom: spacing[2] }}>Admin</Text>
            <TouchableOpacity
              onPress={() => router.push('/admin' as any)}
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: cardBg, padding: spacing[4], borderRadius: 12, marginBottom: spacing[2], borderWidth: 1, borderColor: isDark ? colors.gray[700] : colors.gray[200] }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.red[50], justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="shield-outline" size={18} color={colors.red[500]} />
              </View>
              <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: 15, color: textColor, fontWeight: '500' }}>Admin Dashboard</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
            </TouchableOpacity>
          </>
        )}

        {(user?.role === 'lea' || user?.role === 'admin') && (
          <>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray[500], marginTop: spacing[4], marginBottom: spacing[2] }}>Law Enforcement</Text>
            <TouchableOpacity
              onPress={() => router.push('/lea' as any)}
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: cardBg, padding: spacing[4], borderRadius: 12, marginBottom: spacing[2], borderWidth: 1, borderColor: isDark ? colors.gray[700] : colors.gray[200] }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.blue[50], justifyContent: 'center', alignItems: 'center' }}>
                <Ionicons name="briefcase-outline" size={18} color={colors.blue[500]} />
              </View>
              <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: 15, color: textColor, fontWeight: '500' }}>LEA Portal</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          onPress={handleLogout}
          style={{ backgroundColor: cardBg, padding: spacing[4], borderRadius: 12, marginTop: spacing[4], alignItems: 'center', borderWidth: 1, borderColor: colors.red[100], flexDirection: 'row', justifyContent: 'center', gap: spacing[2] }}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.red[500]} />
          <Text style={{ color: colors.red[500], fontSize: 16, fontWeight: '600' }}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
