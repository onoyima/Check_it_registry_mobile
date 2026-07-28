import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminDeviceCategoriesScreen() {
  const { colors, isDark } = useTheme();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get<{ categories: any[] }>('/admin-dashboard/device-categories');
      setCategories(res.categories || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Device Categories" subtitle="Manage device type categories" />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : categories.length === 0 ? (
          <EmptyState icon="📂" title="No categories" description="No device categories defined" />
        ) : (
          categories.map((cat) => (
            <Card key={cat.id || cat.key} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{cat.name || cat.key}</Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[400] }}>{cat.description || ''}</Text>
                </View>
                <Text style={{ color: colors.gray[400], fontSize: fontSize.sm }}>{cat.device_count || 0} devices</Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminDeviceCategoriesScreen, ['admin']);
