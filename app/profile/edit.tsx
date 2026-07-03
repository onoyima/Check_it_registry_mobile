import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useToast } from '../../src/contexts/ToastContext';
import { themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser, refreshUser } = useAuth();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Name is required.'); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await api.put<{ success: boolean; user: any }>('/auth/profile', {
        name: form.name.trim(),
        phone: form.phone.trim(),
      });
      if (res.success && res.user) {
        await updateUser(res.user);
        await refreshUser();
        showToast('Profile updated successfully', 'success');
        router.back();
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to update profile.');
      showToast(e?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const bgCard = isDark ? colors.gray[800] : '#fff';
  const inputBg = isDark ? colors.gray[700] : '#fff';

  const inputStyle = {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    borderWidth: 1, borderColor: isDark ? colors.gray[600] : colors.gray[300],
    borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4],
    backgroundColor: inputBg,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? colors.gray[900] : colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6], paddingTop: 60 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Edit Profile</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing[4] }}>
        <View style={{ backgroundColor: bgCard, borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
            <TouchableOpacity style={{ position: 'relative' }}>
              <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary[600] + '20', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: colors.primary[600] + '40' }}>
                <Ionicons name="person" size={44} color={colors.primary[600]} />
              </View>
              <View style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary[600], justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: bgCard }}>
                <Ionicons name="camera" size={14} color="#fff" />
              </View>
            </TouchableOpacity>
            <Text style={{ fontSize: fontSize.lg, fontWeight: '600', color: colors.gray[800], marginTop: spacing[2] }}>{user?.name}</Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[500] }}>{user?.email}</Text>
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Full Name</Text>
          <View style={inputStyle}>
            <Ionicons name="person-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              value={form.name} onChangeText={(v) => update('name', v)} placeholder="Your name" placeholderTextColor={colors.gray[400]} />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Email</Text>
          <View style={[inputStyle, { opacity: 0.6 }]}>
            <Ionicons name="mail-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }} value={form.email} editable={false} />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Phone</Text>
          <View style={inputStyle}>
            <Ionicons name="call-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              value={form.phone} onChangeText={(v) => update('phone', v)} placeholder="+233XXXXXXXXX" placeholderTextColor={colors.gray[400]} keyboardType="phone-pad" />
          </View>

          {error && (
            <View style={{ marginBottom: spacing[4], padding: spacing[3], backgroundColor: '#FEF2F2', borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSave}
            disabled={loading || !form.name.trim()}
            style={{ backgroundColor: loading || !form.name.trim() ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="save-outline" size={20} color="#fff" />}
            <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
