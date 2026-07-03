import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useCart } from '../../src/contexts/CartContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { Card, Button, EmptyState } from '../../src/components';
import { useTheme } from '../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius, shadows } from '../../src/constants/theme';

export default function CheckoutScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { items, itemCount, subtotal, platformFee, total, clearCart } = useCart();
  const [processing, setProcessing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string>('paystack');

  const paymentMethods = [
    { id: 'paystack', label: 'Paystack', icon: 'card-outline' },
    { id: 'mobile_money', label: 'Mobile Money', icon: 'phone-portrait-outline' },
    { id: 'bank_transfer', label: 'Bank Transfer', icon: 'business-outline' },
  ];

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      showToast('Cart is empty', 'warning');
      return;
    }
    setProcessing(true);
    try {
      const orderItems = items.map((item) => ({
        listing_id: item.listing_id,
        quantity: item.quantity,
        price: item.listing.price,
      }));

      const res = await api.post<{ success: boolean; order_id: string; reference?: string; message?: string }>('/api/marketplace/checkout', {
        items: orderItems,
        payment_method: selectedPayment,
        total,
      });

      if (res.success) {
        await clearCart();
        showToast('Order placed successfully!', 'success');
        router.replace({ pathname: '/payment/callback', params: { success: 'true', reference: res.reference || res.order_id } });
      } else {
        showToast(res.message || 'Order failed', 'error');
      }
    } catch (e: any) {
      showToast(e?.message || 'Failed to place order', 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[6] }}>
          <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
            <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', marginLeft: spacing[3] }}>Checkout</Text>
          </TouchableOpacity>
        </View>
        <EmptyState icon="cart-outline" title="Nothing to checkout" message="Add items to your cart first" actionLabel="Go to Marketplace" onAction={() => router.replace('/(tabs)/marketplace')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: 60, paddingBottom: spacing[6] }}>
        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', marginLeft: spacing[3] }}>Checkout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing[4], paddingBottom: 220 }}>
        <Card style={{ marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[3] }}>Order Summary</Text>
          {items.map((item) => (
            <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.base, color: colors.gray[800] }} numberOfLines={1}>
                  {item.listing.title || 'Device'} x{item.quantity}
                </Text>
              </View>
              <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[900] }}>
                ₦{((item.listing.price || 0) * item.quantity).toLocaleString()}
              </Text>
            </View>
          ))}
          <View style={{ borderTopWidth: 1, borderTopColor: colors.gray[200], marginTop: spacing[2], paddingTop: spacing[2] }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[1] }}>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[600] }}>Subtotal</Text>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[900] }}>₦{subtotal.toLocaleString()}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[1] }}>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[600] }}>Platform Fee</Text>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[900] }}>₦{platformFee.toLocaleString()}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing[2], borderTopWidth: 1, borderTopColor: colors.gray[200] }}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900] }}>Total</Text>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.primary[600] }}>₦{total.toLocaleString()}</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[3] }}>Shipping Details</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingVertical: spacing[2] }}>
            <Ionicons name="person-outline" size={18} color={colors.gray[500]} />
            <Text style={{ fontSize: fontSize.base, color: colors.gray[800] }}>{user?.name || 'User'}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingVertical: spacing[2] }}>
            <Ionicons name="mail-outline" size={18} color={colors.gray[500]} />
            <Text style={{ fontSize: fontSize.base, color: colors.gray[800] }}>{user?.email || 'N/A'}</Text>
          </View>
        </Card>

        <Card style={{ marginBottom: spacing[4] }}>
          <Text style={{ fontSize: fontSize.lg, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[3] }}>Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              onPress={() => setSelectedPayment(method.id)}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[3], paddingHorizontal: spacing[2], borderRadius: borderRadius.lg, marginBottom: spacing[1], backgroundColor: selectedPayment === method.id ? colors.primary[50] : 'transparent', borderWidth: 1, borderColor: selectedPayment === method.id ? colors.primary[600] : 'transparent' }}
            >
              <Ionicons name={method.icon as any} size={22} color={selectedPayment === method.id ? colors.primary[600] : colors.gray[500]} />
              <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, fontWeight: selectedPayment === method.id ? '600' : '400', color: selectedPayment === method.id ? colors.primary[600] : colors.gray[800] }}>
                {method.label}
              </Text>
              {selectedPayment === method.id && <Ionicons name="checkmark-circle" size={20} color={colors.primary[600]} />}
            </TouchableOpacity>
          ))}
        </Card>
      </ScrollView>

      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: isDark ? colors.gray[800] : '#fff', borderTopWidth: 1, borderTopColor: colors.gray[200], padding: spacing[4], ...shadows.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[3] }}>
          <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800] }}>Total</Text>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.primary[600] }}>₦{total.toLocaleString()}</Text>
        </View>
        <TouchableOpacity
          onPress={handlePlaceOrder}
          disabled={processing}
          style={{ backgroundColor: processing ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 50, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
        >
          {processing ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark-circle" size={20} color="#fff" />}
          <Text style={{ color: '#fff', fontSize: fontSize.lg, fontWeight: '700' }}>{processing ? 'Processing...' : `Place Order - ₦${total.toLocaleString()}`}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
