import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useToast } from '../src/contexts/ToastContext';
import { spacing, fontSize, borderRadius } from '../src/constants/theme';
import { useTheme } from '../src/contexts/ThemeContext';

export default function MFAChallengeScreen() {
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const { actionType, actionLabel } = useLocalSearchParams<{ actionType: string; actionLabel: string }>();
  const [step, setStep] = useState<'initiate' | 'verify' | 'verify_second'>('initiate');
  const [sessionId, setSessionId] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [secondOtp, setSecondOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState('email');
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const secondInputRefs = useRef<(TextInput | null)[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    initiate();
  }, []);

  const initiate = async () => {
    setLoading(true);
    try {
      const res: any = await api.post('/security/mfa/initiate', {
        action_type: actionType || 'critical_action',
      });
      setSessionId(res.session_id);
      setDeliveryMethod(res.delivery_method || 'email');
      setStep('verify');
      setTimeout(() => inputRefs.current[0]?.focus(), 500);
    } catch (e: any) {
      showToast(e?.message || 'Failed to initiate MFA', 'error');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number, isSecond: boolean) => {
    const target = isSecond ? secondOtp : otp;
    const setter = isSecond ? setSecondOtp : setOtp;
    if (value.length > 1) return;
    const copy = [...target];
    copy[index] = value;
    setter(copy);
    if (value && index < 5) {
      const refs = isSecond ? secondInputRefs : inputRefs;
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number, isSecond: boolean) => {
    const target = isSecond ? secondOtp : otp;
    if (key === 'Backspace' && !target[index] && index > 0) {
      const refs = isSecond ? secondInputRefs : inputRefs;
      refs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) return;
    setVerifying(true);
    try {
      if (step === 'verify_second') {
        const secondCode = secondOtp.join('');
        if (secondCode.length !== 6) return;
        const res: any = await api.post('/security/mfa/verify', {
          session_id: sessionId,
          otp: code,
          second_otp: secondCode,
        });
        showToast('Verification successful', 'success');
        router.back();
      } else {
        const res: any = await api.post('/security/mfa/verify', {
          session_id: sessionId,
          otp: code,
        });
        if (res.requires_second_factor) {
          setStep('verify_second');
          setTimeout(() => secondInputRefs.current[0]?.focus(), 300);
        } else {
          showToast('Verification successful', 'success');
          router.back();
        }
      }
    } catch (e: any) {
      showToast(e?.message || 'Verification failed', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const renderOtpInputs = (
    values: string[],
    refs: React.MutableRefObject<(TextInput | null)[]>,
    isSecond: boolean
  ) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[6] }}>
      {values.map((digit, index) => (
        <TextInput
          key={index}
          ref={(r) => { refs.current[index] = r; }}
          style={{
            width: 44, height: 52, borderWidth: 1,
            borderColor: digit ? colors.primary[600] : colors.gray[300],
            borderRadius: borderRadius.md, textAlign: 'center', fontSize: fontSize['2xl'],
            fontWeight: '700', color: colors.gray[900],
            backgroundColor: digit ? colors.primary[50] : (isDark ? colors.gray[800] : '#fff'),
          }}
          keyboardType="number-pad"
          maxLength={1}
          value={digit}
          onChangeText={(v) => handleOtpChange(v, index, isSecond)}
          onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index, isSecond)}
        />
      ))}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color="#fff" size="large" />
          <Text style={{ color: '#fff', fontSize: fontSize.base, marginTop: spacing[4] }}>Initiating MFA...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <Animated.View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing[6], opacity: fadeAnim }}>
        <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: spacing[4], left: spacing[6], width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={{ alignItems: 'center', marginBottom: spacing[8] }}>
          <Ionicons name="shield-checkmark" size={56} color="#fff" />
          <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff', marginTop: spacing[3] }}>
            {step === 'verify_second' ? 'Second Factor' : 'Security Verification'}
          </Text>
          <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[1], textAlign: 'center' }}>
            {step === 'verify_second'
              ? 'Enter the second code sent to your device'
              : `Enter the code sent to your ${deliveryMethod}`}
          </Text>
          {actionLabel && (
            <Text style={{ fontSize: fontSize.sm, color: 'rgba(255,255,255,0.6)', marginTop: spacing[2] }}>
              For: {actionLabel}
            </Text>
          )}
        </View>

        <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[6] }}>
          {step === 'verify' && renderOtpInputs(otp, inputRefs, false)}
          {step === 'verify_second' && renderOtpInputs(secondOtp, secondInputRefs, true)}

          <TouchableOpacity
            onPress={handleVerify}
            disabled={verifying || otp.join('').length !== 6 || (step === 'verify_second' && secondOtp.join('').length !== 6)}
            style={{
              backgroundColor: verifying || otp.join('').length !== 6 ? colors.gray[300] : colors.primary[600],
              borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2],
            }}
          >
            {verifying ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark-circle" size={20} color="#fff" />}
            <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>
              {verifying ? 'Verifying...' : step === 'verify_second' ? 'Verify Second Code' : 'Verify'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}
