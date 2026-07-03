import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { ScreenHeader } from '../../src/components';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useToast } from '../../src/contexts/ToastContext';
import { colors as themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { Preferences } from '../../src/types';

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDark, theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState<Preferences>({
    email_notifications: true,
    push_notifications: true,
    sms_notifications: false,
    dark_mode: isDark,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<Preferences>('/api/settings-management/preferences');
        if (data) setPrefs((p) => ({ ...p, ...data, dark_mode: isDark }));
      } catch (_) {} finally {
        setLoading(false);
      }
    })();
  }, []);

  const togglePref = async (key: keyof Preferences) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    setSaving(true);
    try {
      await api.put('/api/settings-management/preferences', updated);
    } catch (_) {
      setPrefs(prefs);
      showToast('Failed to update preference', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.gray[900] : colors.gray[50], justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </SafeAreaView>
    );
  }

  const bgColor = isDark ? colors.gray[900] : colors.gray[50];
  const cardBg = isDark ? colors.gray[800] : '#fff';
  const sectionTitle = isDark ? colors.gray[400] : colors.gray[500];

  const sections = [
    {
      title: 'Appearance',
      items: [
        { key: 'dark_mode' as const, label: 'Dark Mode', icon: isDark ? 'moon' : 'sunny-outline', isDark: true },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { key: 'email_notifications' as const, label: 'Email Notifications', icon: 'mail-outline', isDark: false },
        { key: 'push_notifications' as const, label: 'Push Notifications', icon: 'notifications-outline', isDark: false },
        { key: 'sms_notifications' as const, label: 'SMS Notifications', icon: 'chatbubble-outline', isDark: false },
      ],
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      <ScreenHeader title="Settings" onBack={() => router.back()} />
      <View style={{ padding: spacing[4] }}>
        {sections.map((section) => (
          <View key={section.title} style={{ backgroundColor: cardBg, borderRadius: borderRadius.xl, overflow: 'hidden', marginBottom: spacing[4] }}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: sectionTitle, padding: spacing[4], paddingBottom: spacing[2], textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {section.title}
            </Text>
            {section.items.map((item, idx) => (
              <View
                key={item.key}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[3], paddingHorizontal: spacing[4], borderBottomWidth: idx < section.items.length - 1 ? 1 : 0, borderBottomColor: colors.gray[100] }}
              >
                <Ionicons name={item.icon as any} size={20} color={colors.gray[500]} />
                <Text style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[800] }}>
                  {item.label}
                </Text>
                {item.isDark ? (
                  <TouchableOpacity
                    onPress={toggleTheme}
                    style={{ width: 44, height: 28, borderRadius: 14, backgroundColor: isDark ? colors.primary[600] : colors.gray[300], justifyContent: 'center', paddingHorizontal: 2 }}
                  >
                    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', alignSelf: isDark ? 'flex-end' : 'flex-start' }} />
                  </TouchableOpacity>
                ) : (
                  <Switch
                    value={!!prefs[item.key]}
                    onValueChange={() => togglePref(item.key)}
                    trackColor={{ false: colors.gray[300], true: colors.primary[600] + '50' }}
                    thumbColor={prefs[item.key] ? colors.primary[600] : colors.gray[400]}
                  />
                )}
              </View>
            ))}
          </View>
        ))}

        <TouchableOpacity
          onPress={async () => {
            Alert.alert('Delete Account', 'Are you sure? This action is irreversible.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: async () => {
                try {
                  await api.del('/api/auth/account');
                  showToast('Account deleted', 'success');
                  router.replace('/');
                } catch (e: any) {
                  showToast(e?.message || 'Failed to delete account', 'error');
                }
              }},
            ]);
          }}
          style={{ backgroundColor: cardBg, borderRadius: borderRadius.xl, padding: spacing[4], flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}
        >
          <Ionicons name="trash-outline" size={20} color={colors.red[500]} />
          <Text style={{ fontSize: fontSize.base, color: colors.red[500], fontWeight: '500' }}>Delete Account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
