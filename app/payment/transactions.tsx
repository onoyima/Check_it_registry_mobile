import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { EmptyState } from '../../src/components/EmptyState';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { Transaction } from '../../src/types';

export default function TransactionHistoryScreen() {
  const { colors, isDark } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get<{ transactions: Transaction[] }>('/payments/transactions');
      setTransactions(res.transactions || []);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Transaction History" subtitle={`${transactions.length} transaction(s)`} />
      <View style={{ padding: 16 }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 40 }} />
        ) : transactions.length === 0 ? (
          <EmptyState icon="💳" title="No transactions yet" description="Your payment history will appear here" />
        ) : (
          transactions.map((txn) => (
            <Card key={txn.id} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800], textTransform: 'capitalize' }}>{txn.type}</Text>
                  <Badge label={txn.status} color={statusColors[txn.status] || colors.gray[500]} />
                </View>
                <CardRow label="Amount" value={`₦${txn.amount?.toLocaleString() || '0'}`} valueColor={colors.primary[600]} />
                <CardRow label="Reference" value={txn.reference || 'N/A'} />
                <CardRow label="Date" value={new Date(txn.created_at).toLocaleDateString()} />
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}
