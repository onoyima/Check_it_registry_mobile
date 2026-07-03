import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useCart } from '../../src/contexts/CartContext';
import { useToast } from '../../src/contexts/ToastContext';
import { Card, Badge, LoadingScreen } from '../../src/components';
import { colors as themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { MarketplaceListing } from '../../src/types';

export default function ListingDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { addItem, items } = useCart();
  const { showToast } = useToast();
  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const fadeAnim = useState(() => new Animated.Value(0))[0];

  const fetchListing = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<MarketplaceListing>(`/api/marketplace/${id}`);
      setListing(data);
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } catch (e: any) {
      setError(e?.message || 'Failed to load listing.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { fetchListing(); }, [fetchListing]));

  const handleAddToCart = async () => {
    if (!listing) return;
    setAddingToCart(true);
    try {
      await addItem(listing);
      showToast('Added to cart!', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Failed to add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = () => {
    if (!listing) return;
    if (!user) {
      showToast('Please login to purchase', 'warning');
      router.push('/(auth)/login');
      return;
    }
    router.push({ pathname: '/marketplace/checkout', params: { listingId: listing.id } });
  };

  const isInCart = items.some((i) => i.listing_id === id);

  if (loading) return <LoadingScreen />;

  if (error || !listing) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.gray[900] : colors.gray[50], justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.red[500]} />
        <Text style={{ marginTop: spacing[3], color: colors.gray[600] }}>{error || 'Listing not found'}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: spacing[4], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, paddingHorizontal: spacing[6], paddingVertical: spacing[3] }}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';
  const textColor = isDark ? colors.gray[100] : colors.gray[900];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }}>
          <View style={{ backgroundColor: colors.primary[600], padding: spacing[6], paddingTop: 60, flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff' }} numberOfLines={1}>
                {listing.title || `${listing.brand || ''} ${listing.model || ''}`}
              </Text>
              <Text style={{ fontSize: fontSize.sm, color: 'rgba(255,255,255,0.8)' }}>Listing Details</Text>
            </View>
            <Badge variant={listing.status === 'sold' ? 'error' : 'success'}>{listing.status}</Badge>
          </View>

          <View style={{ padding: spacing[4] }}>
            <Card style={{ marginBottom: spacing[4] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[4], marginBottom: spacing[4] }}>
                <View style={{ width: 80, height: 80, borderRadius: borderRadius.xl, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name="phone-portrait" size={40} color={colors.gray[400]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.primary[600] }}>
                    {listing.price ? `₦${listing.price.toLocaleString()}` : 'Negotiable'}
                  </Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: 2, textTransform: 'capitalize' }}>
                    Condition: {listing.condition || 'N/A'}
                  </Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>
                    Listed: {listing.created_at ? new Date(listing.created_at).toLocaleDateString() : 'N/A'}
                  </Text>
                </View>
              </View>

              <View style={{ height: 1, backgroundColor: colors.gray[100], marginBottom: spacing[4] }} />

              <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: textColor }}>Description</Text>
              <Text style={{ fontSize: fontSize.base, color: colors.gray[500], marginTop: spacing[2], lineHeight: 22 }}>
                {listing.description || 'No description provided.'}
              </Text>

              {listing.seller && (
                <View style={{ marginTop: spacing[4], flexDirection: 'row', alignItems: 'center', gap: spacing[3], padding: spacing[3], backgroundColor: colors.gray[50], borderRadius: borderRadius.lg }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[600] + '15', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="person" size={20} color={colors.primary[600]} />
                  </View>
                  <View>
                    <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: textColor }}>{listing.seller.name || 'Seller'}</Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500] }}>Seller</Text>
                  </View>
                </View>
              )}
            </Card>

            {listing.status !== 'sold' && (
              <View style={{ gap: spacing[3] }}>
                <TouchableOpacity
                  onPress={handleAddToCart}
                  disabled={addingToCart || isInCart}
                  style={{ backgroundColor: isInCart ? colors.gray[300] : (isDark ? colors.gray[700] : '#fff'), borderRadius: borderRadius.lg, padding: spacing[4], alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: spacing[2], borderWidth: 1.5, borderColor: isInCart ? colors.gray[300] : colors.primary[600] }}
                >
                  {addingToCart ? (
                    <ActivityIndicator color={colors.primary[600]} size="small" />
                  ) : (
                    <Ionicons name={isInCart ? 'checkmark-circle' : 'cart-outline'} size={20} color={isInCart ? colors.gray[500] : colors.primary[600]} />
                  )}
                  <Text style={{ color: isInCart ? colors.gray[500] : colors.primary[600], fontWeight: '700', fontSize: fontSize.base }}>
                    {isInCart ? 'Added to Cart' : 'Add to Cart'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleBuyNow}
                  style={{ backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, padding: spacing[4], alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: spacing[2] }}
                >
                  <Ionicons name="flash-outline" size={20} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: fontSize.base }}>Buy Now</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}
