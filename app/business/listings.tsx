import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function BusinessMyListingsScreen() {
  const { colors, isDark } = useTheme();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const res = await api.get<{ listings: any[] }>('/business/my-listings');
      setListings(res.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="My Listings" subtitle={`${listings.length} listing(s)`} />
      <View style={{ padding: 16 }}>
        <TouchableOpacity
          onPress={() => router.push('/marketplace/create')}
          style={{
            backgroundColor: colors.primary[600],
            padding: 14,
            borderRadius: 10,
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>+ Create Listing</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : listings.length === 0 ? (
          <EmptyState icon="🏪" title="No listings" description="Create your first listing" />
        ) : (
          listings.map((l) => (
            <TouchableOpacity
              key={l.id}
              style={{
                backgroundColor: colors.white,
                padding: 14,
                borderRadius: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.gray[200],
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{l.title}</Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.primary[600], fontWeight: '600' }}>
                    ₦{l.price?.toLocaleString()}
                  </Text>
                </View>
                <Badge label={l.status} color={statusColors[l.status]} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(BusinessMyListingsScreen, ['business']);
