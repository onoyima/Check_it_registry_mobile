import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, Switch } from 'react-native';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { fontSize } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function AdminSystemSettingsScreen() {
  const { colors, isDark } = useTheme();
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get<{ settings: any }>('/api/admin-system/settings');
      setSettings(res.settings || {});
    } catch {
      setSettings({});
    } finally {
      setLoading(false);
    }
  };

  const toggleSetting = (key: string) => {
    setSettings((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/api/admin-system/settings', { settings });
      Alert.alert('Saved', 'Settings updated successfully');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const booleanSettings = Object.entries(settings).filter(([_, v]) => typeof v === 'boolean');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="System Settings" subtitle="Configure application settings" />
      <View style={{ padding: 16 }}>
        {booleanSettings.length === 0 ? (
          <Card style={{ padding: 16 }}>
            <Text style={{ color: colors.gray[500] }}>No configurable settings available</Text>
          </Card>
        ) : (
          booleanSettings.map(([key, value]) => (
            <Card key={key} style={{ marginBottom: 8 }}>
              <View style={{ padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: fontSize.md, color: colors.gray[700], textTransform: 'capitalize' }}>
                  {key.replace(/_/g, ' ')}
                </Text>
                <Switch
                  value={!!value}
                  onValueChange={() => toggleSetting(key)}
                  trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
                  thumbColor={value ? colors.primary[600] : colors.gray[400]}
                />
              </View>
            </Card>
          ))
        )}

        {booleanSettings.length > 0 && (
          <Button title="Save Changes" onPress={handleSave} loading={saving} style={{ marginTop: 16 }} />
        )}
      </View>
    </ScrollView>
  );
}

export default withProtectedRoute(AdminSystemSettingsScreen, ['admin']);
