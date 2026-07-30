import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { withProtectedRoute } from '../../src/components/ProtectedRoute';

function BusinessRegisterScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    business_name: '',
    business_type: '',
    registration_number: '',
    address: '',
    phone: '',
    website: '',
  });
  const [loading, setLoading] = useState(false);

  const updateField = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleRegister = async () => {
    if (!form.business_name.trim() || !form.phone.trim()) {
      showToast('Business name and phone are required', 'warning');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/business/onboard', form);
      showToast('Business registered successfully', 'success');
      await refreshUser();
      router.replace('/business');
    } catch (e: any) {
      showToast(e?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4],
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6], paddingTop: 60 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>Register Business</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing[4] }}>
        <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[6], borderWidth: 1, borderColor: colors.gray[200] }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Business Name *</Text>
          <View style={inputStyle}>
            <Ionicons name="business-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="Your business name" placeholderTextColor={colors.gray[400]}
              value={form.business_name} onChangeText={(v) => updateField('business_name', v)} />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Business Type</Text>
          <View style={inputStyle}>
            <Ionicons name="apps-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="e.g. Retail, Repair Shop" placeholderTextColor={colors.gray[400]}
              value={form.business_type} onChangeText={(v) => updateField('business_type', v)} />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Registration Number</Text>
          <View style={inputStyle}>
            <Ionicons name="document-text-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="Optional" placeholderTextColor={colors.gray[400]}
              value={form.registration_number} onChangeText={(v) => updateField('registration_number', v)} />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Business Address</Text>
          <View style={inputStyle}>
            <Ionicons name="location-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="Your business address" placeholderTextColor={colors.gray[400]}
              value={form.address} onChangeText={(v) => updateField('address', v)} />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Phone *</Text>
          <View style={inputStyle}>
            <Ionicons name="call-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="+233XXXXXXXXX" placeholderTextColor={colors.gray[400]}
              value={form.phone} onChangeText={(v) => updateField('phone', v)} keyboardType="phone-pad" />
          </View>

          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Website</Text>
          <View style={inputStyle}>
            <Ionicons name="globe-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="https://example.com" placeholderTextColor={colors.gray[400]}
              value={form.website} onChangeText={(v) => updateField('website', v)} keyboardType="url" autoCapitalize="none" />
          </View>

          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading || !form.business_name.trim() || !form.phone.trim()}
            style={{ backgroundColor: loading || !form.business_name.trim() || !form.phone.trim() ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2], marginTop: spacing[2] }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark" size={20} color="#fff" />}
            <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Registering...' : 'Register Business'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default withProtectedRoute(BusinessRegisterScreen, ['user']);
