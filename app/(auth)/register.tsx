import { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated, Image, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useToast } from '../../src/contexts/ToastContext';
import { themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useRef(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }).current;

  const updateField = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleRegister = async () => {
    const { name, email, phone, password, confirmPassword } = form;
    if (!name.trim() || !email.trim() || !password) return;
    if (!acceptTerms) {
      setError('You must accept the Terms of Service and Privacy Policy.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await register(email.trim(), password, name.trim(), phone.trim());
      showToast('Account created! Welcome!', 'success');
      router.replace('/(tabs)/dashboard');
    } catch (e: any) {
      setError(e?.message || 'Registration failed. Try again.');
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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing[6] }}>
          <Animated.View style={{ opacity: fadeAnim }}>
            <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: spacing[4] }}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>

            <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
              <Image source={require('../../assets/logo.png')} style={{ width: 96, height: 96 }} resizeMode="contain" />
              <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff', marginTop: spacing[3] }}>Create Account</Text>
              <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1] }}>Join the Prove Ownership</Text>
            </View>

            <View style={{ backgroundColor: colors.white, borderRadius: borderRadius.xl, padding: spacing[6] }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Full Name</Text>
              <View style={inputStyle}>
                <Ionicons name="person-outline" size={20} color={colors.gray[400]} />
                <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                  placeholder="John Doe" placeholderTextColor={colors.gray[400]}
                  value={form.name} onChangeText={(v) => updateField('name', v)} />
              </View>

              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Email</Text>
              <View style={inputStyle}>
                <Ionicons name="mail-outline" size={20} color={colors.gray[400]} />
                <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                  placeholder="you@example.com" placeholderTextColor={colors.gray[400]}
                  value={form.email} onChangeText={(v) => updateField('email', v)} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Phone</Text>
              <View style={inputStyle}>
                <Ionicons name="call-outline" size={20} color={colors.gray[400]} />
                <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                  placeholder="+233XXXXXXXXX" placeholderTextColor={colors.gray[400]}
                  value={form.phone} onChangeText={(v) => updateField('phone', v)} keyboardType="phone-pad" />
              </View>

              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Password</Text>
              <View style={inputStyle}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
                <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                  placeholder="Min. 6 characters" placeholderTextColor={colors.gray[400]}
                  value={form.password} onChangeText={(v) => updateField('password', v)} secureTextEntry={!showPassword} />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.gray[400]} />
                </TouchableOpacity>
              </View>

              <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Confirm Password</Text>
              <View style={inputStyle}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
                <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                  placeholder="Confirm password" placeholderTextColor={colors.gray[400]}
                  value={form.confirmPassword} onChangeText={(v) => updateField('confirmPassword', v)} secureTextEntry={!showPassword} />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing[4], backgroundColor: colors.gray[50], borderRadius: borderRadius.lg, padding: spacing[3] }}>
                <TouchableOpacity onPress={() => setAcceptTerms(!acceptTerms)} style={{ marginRight: spacing[3], marginTop: 2 }}>
                  <Ionicons name={acceptTerms ? 'checkbox' : 'square-outline'} size={22} color={acceptTerms ? colors.primary[600] : colors.gray[400]} />
                </TouchableOpacity>
                <Text style={{ flex: 1, fontSize: fontSize.xs, color: colors.gray[600], lineHeight: 18 }}>
                  I have read and agree to the{' '}
                  <Text style={{ color: colors.primary[600], fontWeight: '600' }}>Terms of Service</Text>,{' '}
                  <Text style={{ color: colors.primary[600], fontWeight: '600' }}>Privacy Policy</Text>, and{' '}
                  <Text style={{ color: colors.primary[600], fontWeight: '600' }}>Cookie Policy</Text>.
                  {' '}I understand that Prove Ownership is a device registry and notification platform and does NOT guarantee device recovery.
                </Text>
              </View>

              {error && (
                <View style={{ padding: spacing[3], backgroundColor: '#FEF2F2', borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red, marginBottom: spacing[3] }}>
                  <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
                </View>
              )}

              <TouchableOpacity
                onPress={handleRegister}
                disabled={loading || !form.name.trim() || !form.email.trim() || !form.password || !acceptTerms}
                style={{ backgroundColor: loading || !form.name.trim() || !form.email.trim() || !form.password || !acceptTerms ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="person-add-outline" size={20} color="#fff" />}
                <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Creating account...' : 'Create Account'}</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing[6], marginBottom: spacing[8] }}>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: fontSize.sm }}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={{ color: '#fff', fontSize: fontSize.sm, fontWeight: '600' }}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
