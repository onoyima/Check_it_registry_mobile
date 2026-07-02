import { ScrollView } from 'react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { EmptyState } from '../../src/components/EmptyState';
import { colors } from '../../src/constants/theme';

export default function MarketplaceInboxScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Marketplace Inbox" />
      <EmptyState icon="💬" title="No conversations" description="Messages about your listings will appear here" />
    </ScrollView>
  );
}
