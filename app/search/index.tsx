import { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, statusColors, fontSize } from '../../src/constants/theme';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) { Alert.alert('Error', 'Enter a search term'); return; }
    setSearching(true);
    setSearched(true);
    try {
      const res = await api.get<{ results: any[] }>(`/search?q=${encodeURIComponent(query.trim())}`);
      setResults(res.results || []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Search" subtitle="Search devices, listings, reports" />
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            <TextInput
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: colors.gray[300],
                borderRadius: 10,
                padding: 14,
                fontSize: 16,
                backgroundColor: colors.white,
              }}
              placeholder="Search..."
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={handleSearch}
              disabled={searching}
              style={{
                backgroundColor: colors.primary[600],
                paddingHorizontal: 20,
                borderRadius: 10,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {searching ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '600' }}>Go</Text>}
            </TouchableOpacity>
          </View>

          {searching ? (
            <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 20 }} />
          ) : searched && results.length === 0 ? (
            <EmptyState icon="🔍" title="No results" description="Try a different search term" />
          ) : (
            results.map((r, i) => (
              <Card key={r.id || i} style={{ marginBottom: 8 }}>
                <View style={{ padding: 14 }}>
                  <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{r.title || r.name || r.brand}</Text>
                  <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{r.type || ''}</Text>
                  {r.status && <Text style={{ fontSize: fontSize.sm, color: statusColors[r.status] || colors.gray[500], marginTop: 4, textTransform: 'capitalize' }}>{r.status}</Text>}
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
