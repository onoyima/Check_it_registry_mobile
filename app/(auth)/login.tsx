import { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useToast } from '../../src/contexts/ToastContext';
import { themeColors, spacing, fontSize, borderRadius } from '../../src/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) return;
    setLoading(true);
    setError(null);
    try {
      await login(email.trim(), password);
      showToast('Welcome back!', 'success');
      router.replace('/(tabs)/dashboard');
    } catch (e: any) {
      setError(e?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Animated.View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing[6], opacity: fadeAnim }}>
          <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: spacing[4], left: spacing[6], width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          <View style={{ alignItems: 'center', marginBottom: spacing[8] }}>
            <Image source={require('../../assets/logo.png')} style={{ width: 96, height: 96 }} resizeMode="contain" />
            <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff', marginTop: spacing[3] }}>Welcome Back</Text>
            <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1] }}>Sign in to your account</Text>
          </View>

          <View style={{ backgroundColor: colors.white, borderRadius: borderRadius.xl, padding: spacing[6] }}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Email</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: error ? colors.red[500] : colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4] }}>
              <Ionicons name="mail-outline" size={20} color={colors.gray[400]} />
              <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                placeholder="you@example.com" placeholderTextColor={colors.gray[400]}
                value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>

            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>Password</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: error ? colors.red[500] : colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[2] }}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
              <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
                placeholder="Password" placeholderTextColor={colors.gray[400]}
                value={password} onChangeText={setPassword}
                secureTextEntry={!showPassword} />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.gray[400]} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
              <Text style={{ fontSize: fontSize.sm, color: colors.primary[600], textAlign: 'right', fontWeight: '500' }}>Forgot password?</Text>
            </TouchableOpacity>

            {error && (
              <View style={{ marginTop: spacing[3], padding: spacing[3], backgroundColor: '#FEF2F2', borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: themeColors.red }}>
                <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading || !email.trim() || !password}
              style={{ backgroundColor: loading || !email.trim() || !password ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', marginTop: spacing[5], flexDirection: 'row', gap: spacing[2] }}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="log-in-outline" size={20} color="#fff" />}
              <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Signing in...' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing[6] }}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: fontSize.sm }}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={{ color: '#fff', fontSize: fontSize.sm, fontWeight: '600' }}>Register</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
