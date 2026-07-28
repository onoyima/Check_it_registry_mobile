import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function SellerOrdersScreen() {
  const { colors, isDark } = useTheme();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get<{ orders: any[] }>('/seller/orders');
      setOrders(res.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Seller Orders" subtitle="Orders for your listings" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : orders.length === 0 ? (
          <EmptyState icon="📦" title="No orders" description="No one has purchased your listings yet" />
        ) : (
          orders.map((o) => (
            <Card key={o.id} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14 }}>
                <CardRow label="Buyer" value={o.buyer_email || o.buyer_id || 'N/A'} />
                <CardRow label="Amount" value={`₦${o.amount?.toLocaleString() || '0'}`} valueColor={colors.primary[600]} />
                <CardRow label="Status" value={o.status} valueColor={statusColors[o.status]} />
                <CardRow label="Date" value={new Date(o.created_at).toLocaleDateString()} />
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(SellerOrdersScreen, ['business']);
