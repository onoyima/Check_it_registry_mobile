import { useState } from 'react';
import { View, Text, ScrollView, Switch, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { colors, fontSize } from '../../src/constants/theme';

export default function SettingsScreen() {
  const { user } = useAuth();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);

  const menuItems = [
    { title: 'Profile', icon: '👤', route: '/profile' },
    { title: 'Notifications', icon: '🔔', route: '/notifications' },
    { title: 'Privacy Policy', icon: '🔒', route: '/privacy' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <ScreenHeader title="Settings" />
      <View style={{ padding: 16 }}>
        <Card style={{ marginBottom: 16 }}>
          <View style={{ padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: 22, color: colors.primary[600] }}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800] }}>{user?.name}</Text>
                <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{user?.email}</Text>
              </View>
            </View>
          </View>
        </Card>

        <Card style={{ marginBottom: 16 }}>
          <View style={{ padding: 14 }}>
            <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: colors.gray[700], marginBottom: 12 }}>Notifications</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ color: colors.gray[700] }}>Push Notifications</Text>
              <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ false: colors.gray[300], true: colors.primary[300] }} thumbColor={pushEnabled ? colors.primary[600] : colors.gray[400]} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.gray[700] }}>Email Notifications</Text>
              <Switch value={emailEnabled} onValueChange={setEmailEnabled} trackColor={{ false: colors.gray[300], true: colors.primary[300] }} thumbColor={emailEnabled ? colors.primary[600] : colors.gray[400]} />
            </View>
          </View>
        </Card>

        {menuItems.map((item) => (
          <Card key={item.route} onPress={() => router.push(item.route as any)} style={{ marginBottom: 8 }}>
            <View style={{ padding: 14, flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 20, marginRight: 12 }}>{item.icon}</Text>
              <Text style={{ fontSize: fontSize.md, color: colors.gray[700] }}>{item.title}</Text>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}
