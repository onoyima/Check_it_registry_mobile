import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, TextInput, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useCart } from '../../src/contexts/CartContext';
import { Card, Badge, EmptyState, LoadingScreen } from '../../src/components';
import { colors as themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { MarketplaceListing } from '../../src/types';

export default function MarketplaceScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { itemCount } = useCart();
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchListings = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<MarketplaceListing[]>('/api/marketplace');
      setListings(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load marketplace.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { setLoading(true); fetchListings(); }, [fetchListings]));

  const onRefresh = () => { setRefreshing(true); fetchListings(); };

  const filtered = listings.filter(
    (l) =>
      l.title?.toLowerCase().includes(search.toLowerCase()) ||
      l.description?.toLowerCase().includes(search.toLowerCase()) ||
      l.brand?.toLowerCase().includes(search.toLowerCase()) ||
      l.model?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && !refreshing) return <LoadingScreen />;

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const textColor = isDark ? colors.gray[100] : colors.gray[900];
  const cardBg = isDark ? colors.gray[800] : '#fff';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <View style={{ backgroundColor: colors.primary[600], paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[6] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff' }}>Marketplace</Text>
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            <TouchableOpacity
              onPress={() => router.push('/marketplace/cart')}
              style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: borderRadius.lg, padding: spacing[2], position: 'relative' }}
            >
              <Ionicons name="cart-outline" size={22} color="#fff" />
              {itemCount > 0 && (
                <View style={{ position: 'absolute', top: -4, right: -4, backgroundColor: colors.white, borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2 }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: colors.primary[600] }}>{itemCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/marketplace/create')}
              style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: borderRadius.lg, padding: spacing[2] }}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 40, marginTop: spacing[4] }}>
          <Ionicons name="search" size={18} color="rgba(255,255,255,0.7)" />
          <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.sm, color: '#fff' }}
            placeholder="Search listings..." placeholderTextColor="rgba(255,255,255,0.5)"
            value={search} onChangeText={setSearch} />
        </View>
      </View>

      {error && !refreshing ? (
        <EmptyState icon="alert-circle-outline" title="Error" message={error} actionLabel="Retry" onAction={() => { setLoading(true); fetchListings(); }} />
      ) : filtered.length === 0 ? (
        <EmptyState icon="storefront-outline" title={search ? 'No results' : 'No listings yet'}
          message={search ? 'Try a different search' : 'Be the first to list a device'}
          actionLabel={search ? undefined : 'Create Listing'}
          onAction={search ? undefined : () => router.push('/marketplace/create')} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing[4], paddingBottom: spacing[8] }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/marketplace/${item.id}`)}>
              <Card style={{ marginBottom: spacing[3] }}>
                <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                  <View style={{ width: 64, height: 64, borderRadius: borderRadius.lg, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="phone-portrait" size={28} color={colors.gray[400]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: textColor }} numberOfLines={1}>
                      {item.title || `${item.brand || ''} ${item.model || ''}`}
                    </Text>
                    <Text style={{ fontSize: fontSize.xs, color: colors.gray[500], marginTop: 2 }} numberOfLines={2}>
                      {item.description}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginTop: spacing[2] }}>
                      <Text style={{ fontSize: fontSize.base, fontWeight: '700', color: colors.primary[600] }}>
                        {item.price ? `₦${item.price.toLocaleString()}` : 'Negotiable'}
                      </Text>
                      <Badge variant={item.status === 'sold' ? 'error' : 'success'}>{item.status}</Badge>
                    </View>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
