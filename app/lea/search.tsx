import { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card, CardRow } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { statusColors, fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function LEADeviceSearchScreen() {
  const { colors, isDark } = useTheme();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) { Alert.alert('Error', 'Enter search term'); return; }
    setSearching(true);
    setSearched(true);
    try {
      const res = await api.get<{ devices: any[] }>(`/lea-portal/device-search?q=${encodeURIComponent(query.trim())}`);
      setResults(res.devices || []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Device Search" subtitle="Search registered devices" />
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
              placeholder="Search by IMEI, serial, brand..."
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
              {searching ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '600' }}>Search</Text>}
            </TouchableOpacity>
          </View>

          {searching ? (
            <ActivityIndicator size="large" color={colors.primary[600]} style={{ marginTop: 20 }} />
          ) : searched && results.length === 0 ? (
            <Card style={{ padding: 16 }}>
              <Text style={{ color: colors.gray[500], textAlign: 'center' }}>No devices match your search</Text>
            </Card>
          ) : (
            results.map((d) => (
              <TouchableOpacity
                key={d.id}
                style={{
                  backgroundColor: colors.white,
                  padding: 14,
                  borderRadius: 12,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: colors.gray[200],
                }}
              >
                <Text style={{ fontWeight: '600', color: colors.gray[800] }}>{d.brand} {d.model}</Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>IMEI: {d.imei || 'N/A'}</Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>Owner: {d.user_name || d.user_id || 'Unknown'}</Text>
                <Badge label={d.status} color={statusColors[d.status]} style={{ marginTop: 6 }} />
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default withProtectedRoute(LEADeviceSearchScreen, ['lea']);
