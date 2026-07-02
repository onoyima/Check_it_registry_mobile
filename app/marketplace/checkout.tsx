import { ScrollView, View, Text } from 'react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { colors, fontSize } from '../../src/constants/theme';

export default function CheckoutScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Checkout" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginBottom: 16 }}>
              Order Summary
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.gray[600] }}>Subtotal</Text>
              <Text style={{ fontWeight: '500' }}>₦0</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.gray[600] }}>Platform Fee</Text>
              <Text style={{ fontWeight: '500' }}>₦0</Text>
            </View>
            <View style={{ borderTopWidth: 1, borderTopColor: colors.gray[200], paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700', color: colors.gray[800] }}>Total</Text>
              <Text style={{ fontWeight: '700', color: colors.primary[600], fontSize: fontSize.xl }}>₦0</Text>
            </View>
          </View>
        </Card>
        <Button title="Place Order" onPress={() => {}} style={{ marginTop: 20 }} disabled />
        <Text style={{ textAlign: 'center', color: colors.gray[400], fontSize: fontSize.sm, marginTop: 12 }}>
          Add items to cart before checkout
        </Text>
      </View>
    </ScrollView>
  );
}
