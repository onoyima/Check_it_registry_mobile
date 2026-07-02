import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { colors } from '../../src/constants/theme';

export default function CartScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Cart" />
      <EmptyState icon="🛒" title="Your cart is empty" description="Browse the marketplace to add items" />
      <Button
        title="Browse Marketplace"
        onPress={() => router.replace('/(tabs)/marketplace')}
        style={{ margin: 16 }}
        variant="outline"
      />
    </ScrollView>
  );
}
