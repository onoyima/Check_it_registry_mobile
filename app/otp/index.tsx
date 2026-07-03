import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useToast } from '../../src/contexts/ToastContext';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function OTPScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { email, purpose } = useLocalSearchParams<{ email: string; purpose: string }>();
  const { showToast } = useToast();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
    setCanResend(true);
  }, [timer]);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      showToast('Please enter the complete 6-digit code', 'warning');
      return;
    }
    setLoading(true);
    try {
      const endpoint = purpose === 'device-check' ? '/auth/verify-device' : '/auth/verify-otp';
      await api.post(endpoint, { email, otp: code });
      showToast('Verification successful', 'success');
      router.replace('/(tabs)/dashboard');
    } catch (e: any) {
      showToast(e?.message || 'Invalid OTP code', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setCanResend(false);
    setTimer(60);
    try {
      await api.post('/auth/resend-device-otp', { email });
      showToast('OTP resent successfully', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Failed to resend OTP', 'error');
      setCanResend(true);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <Animated.View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing[6], opacity: fadeAnim }}>
        <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: spacing[4], left: spacing[6], width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={{ alignItems: 'center', marginBottom: spacing[8] }}>
          <Ionicons name="lock-closed" size={56} color="#fff" />
          <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff', marginTop: spacing[3] }}>Verify OTP</Text>
          <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1], textAlign: 'center' }}>
            Enter the 6-digit code sent to your device
          </Text>
        </View>

        <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[6] }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[6] }}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => { inputRefs.current[index] = ref; }}
                style={{
                  width: 44, height: 52, borderWidth: 1,
                  borderColor: digit ? colors.primary[600] : colors.gray[300],
                  borderRadius: borderRadius.md, textAlign: 'center', fontSize: fontSize['2xl'],
                  fontWeight: '700', color: colors.gray[900], backgroundColor: digit ? colors.primary[50] : (isDark ? colors.gray[800] : '#fff'),
                }}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(v) => handleOtpChange(v, index)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={handleVerifyOTP}
            disabled={loading || otp.join('').length !== 6}
            style={{ backgroundColor: loading || otp.join('').length !== 6 ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark-circle" size={20} color="#fff" />}
            <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Verifying...' : 'Verify'}</Text>
          </TouchableOpacity>

          <View style={{ alignItems: 'center', marginTop: spacing[4] }}>
            {canResend ? (
              <TouchableOpacity onPress={handleResend}>
                <Text style={{ color: colors.primary[600], fontSize: fontSize.sm, fontWeight: '600' }}>Resend Code</Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ color: colors.gray[500], fontSize: fontSize.sm }}>Resend code in {timer}s</Text>
            )}
          </View>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}
