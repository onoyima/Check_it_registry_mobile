import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { Badge } from '../../src/components/Badge';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { colors, statusColors, fontSize } from '../../src/constants/theme';
import { MarketplaceListing } from '../../src/types';

export default function MarketplaceListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const res = await api.get<{ listing: MarketplaceListing }>(`/marketplace/${id}`);
      setListing(res.listing);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load listing');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      await api.post(`/marketplace/${id}/purchase`);
      Alert.alert('Success', 'Purchase initiated! Check your orders.', [
        { text: 'OK', onPress: () => router.replace('/(tabs)/marketplace') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Purchase failed');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (!listing) return null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Listing Details" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.gray[900] }}>{listing.title}</Text>
            {listing.status && <Badge label={listing.status} color={statusColors[listing.status]} size="md" style={{ marginTop: 8 }} />}
          </View>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: fontSize.md, color: colors.gray[600], lineHeight: 22 }}>{listing.description}</Text>
          </View>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <View style={{ padding: 16 }}>
            <CardRow label="Price" value={`₦${listing.price?.toLocaleString()}`} valueColor={colors.primary[600]} />
            <CardRow label="Currency" value={listing.currency || 'NGN'} />
            <CardRow label="Status" value={listing.status} valueColor={statusColors[listing.status]} />
            <CardRow label="Listed" value={new Date(listing.created_at).toLocaleDateString()} />
          </View>
        </Card>

        {listing.status === 'active' && (
          <Button
            title="Purchase Now"
            onPress={handlePurchase}
            loading={purchasing}
            style={{ marginTop: 20 }}
            icon="🛒"
          />
        )}
      </View>
    </ScrollView>
  );
}
