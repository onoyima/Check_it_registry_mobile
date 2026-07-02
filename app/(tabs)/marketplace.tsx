import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { api } from '../../src/api/client';
import { MarketplaceListing } from '../../src/types';

export default function MarketplaceScreen() {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const res = await api.get<{ listings: MarketplaceListing[] }>('/marketplace');
      setListings(res.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9fafb' }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ padding: 24, paddingTop: 60, backgroundColor: '#059669' }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#fff' }}>Marketplace</Text>
        <Text style={{ color: '#a7f3d0', marginTop: 4 }}>{listings.length} listings available</Text>
      </View>

      <View style={{ padding: 16 }}>
        {listings.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Text style={{ fontSize: 40 }}>🏪</Text>
            <Text style={{ fontSize: 16, color: '#6b7280', marginTop: 12 }}>No listings yet</Text>
          </View>
        ) : (
          listings.map((listing) => (
            <TouchableOpacity
              key={listing.id}
              onPress={() => router.push(`/marketplace/${listing.id}`)}
              style={{
                backgroundColor: '#fff',
                padding: 16,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#e5e7eb',
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#111827' }}>
                {listing.title}
              </Text>
              <Text style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }} numberOfLines={2}>
                {listing.description}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: '#059669' }}>
                  ₦{listing.price?.toLocaleString()}
                </Text>
                <Text style={{ fontSize: 12, color: '#9ca3af', textTransform: 'capitalize' }}>
                  {listing.status}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
