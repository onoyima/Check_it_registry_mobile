import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../src/contexts/CartContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { Card, EmptyState } from '../../src/components';
import { useTheme } from '../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius, shadows } from '../../src/constants/theme';

export default function CartScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { items, loading, itemCount, subtotal, platformFee, total, removeItem, clearCart } = useCart();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = (listingId: string) => {
    Alert.alert('Remove Item', 'Are you sure you want to remove this item from cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => { setRemovingId(listingId); removeItem(listingId); setRemovingId(null); } },
    ]);
  };

  const handleCheckout = () => {
    if (!user) {
      showToast('Please login to checkout', 'warning');
      router.push('/(auth)/login');
      return;
    }
    router.push('/marketplace/checkout');
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50], justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Cart ({itemCount})</Text>
          {itemCount > 0 && (
            <TouchableOpacity onPress={() => { clearCart(); showToast('Cart cleared', 'info'); }} style={{ padding: spacing[2] }}>
              <Ionicons name="trash-outline" size={20} color="rgba(255,255,255,0.8)" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {itemCount === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          message="Browse the marketplace to add items"
          actionLabel="Browse Marketplace"
          onAction={() => router.replace('/(tabs)/marketplace')}
        />
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: spacing[4], paddingBottom: 180 }}
            renderItem={({ item }) => (
              <Card style={{ marginBottom: spacing[3] }}>
                <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                  <View style={{ width: 72, height: 72, borderRadius: borderRadius.lg, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="phone-portrait" size={32} color={colors.gray[400]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[900] }} numberOfLines={1}>
                      {item.listing.title || `${item.listing.brand || ''} ${item.listing.model || ''}`}
                    </Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }} numberOfLines={1}>
                      {item.listing.condition || 'N/A'} Condition
                    </Text>
                    <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.primary[600], marginTop: spacing[1] }}>
                      {item.listing.price ? `₦${(item.listing.price * item.quantity).toLocaleString()}` : 'Negotiable'}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing[1], gap: spacing[3] }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
                        <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Qty: {item.quantity}</Text>
                      </View>
                      <TouchableOpacity onPress={() => handleRemove(item.listing_id)}>
                        <Text style={{ fontSize: fontSize.xs, color: colors.red[500], fontWeight: '500' }}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Card>
            )}
          />

          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: isDark ? colors.gray[800] : '#fff', borderTopWidth: 1, borderTopColor: colors.gray[200], padding: spacing[4], ...shadows.lg }}>
            <View style={{ marginBottom: spacing[3] }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[1] }}>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[600] }}>Subtotal ({itemCount} items)</Text>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[900] }}>₦{subtotal.toLocaleString()}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[1] }}>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[600] }}>Platform Fee (2%)</Text>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[900] }}>₦{platformFee.toLocaleString()}</Text>
              </View>
              <View style={{ borderTopWidth: 1, borderTopColor: colors.gray[200], paddingTop: spacing[2], flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900] }}>Total</Text>
                <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.primary[600] }}>₦{total.toLocaleString()}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleCheckout}
              style={{ backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, height: 50, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
            >
              <Ionicons name="cart" size={20} color="#fff" />
              <Text style={{ color: '#fff', fontSize: fontSize.lg, fontWeight: '700' }}>Proceed to Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
