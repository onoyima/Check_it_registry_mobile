import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminMarketplaceManagementScreen() {
  const { colors, isDark } = useTheme();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const res = await api.get<{ listings: any[] }>('/admin-dashboard/marketplace');
      setListings(res.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Marketplace Management" subtitle="All marketplace listings" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : listings.length === 0 ? (
          <EmptyState icon="🏪" title="No listings" description="No marketplace listings" />
        ) : (
          listings.map((l) => (
            <Card key={l.id} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800], flex: 1 }} numberOfLines={1}>{l.title}</Text>
                  <Badge label={l.status} color={statusColors[l.status]} />
                </View>
                <Text style={{ fontSize: fontSize.sm, color: colors.primary[600], fontWeight: '600', marginTop: 4 }}>
                  ₦{l.price?.toLocaleString()}
                </Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminMarketplaceManagementScreen, ['admin']);
