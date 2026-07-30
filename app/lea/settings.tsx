import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Input } from '../../src/components/Input';
import { Button } from '../../src/components/Button';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function LEASettingsScreen() {
  const { colors, isDark } = useTheme();
  const [region, setRegion] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/api/lea-portal/settings', { region, department });
      Alert.alert('Saved', 'Settings updated');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="LEA Settings" subtitle="Configure your preferences" />
      <View style={{ padding: 16 }}>
        <Card>
          <View style={{ padding: 16 }}>
            <Input label="Region / Jurisdiction" placeholder="e.g. Lagos State" value={region} onChangeText={setRegion} />
            <Input label="Department / Unit" placeholder="e.g. Cyber Crime Unit" value={department} onChangeText={setDepartment} />
            <Button title="Save Settings" onPress={handleSave} loading={loading} />
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(LEASettingsScreen, ['lea']);
