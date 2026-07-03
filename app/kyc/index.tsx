import { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { spacing, fontSize, borderRadius } from '../../src/constants/theme';
import type { KYCData } from '../../src/types';

type KYSStep = 'intro' | 'nin' | 'confirm' | 'selfie' | 'review' | 'submitting';

export default function KYCScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const { colors, isDark } = useTheme();
  const [step, setStep] = useState<KYSStep>('intro');
  const [nin, setNin] = useState('');
  const [loading, setLoading] = useState(false);
  const [kycData, setKycData] = useState<KYCData | null>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const animateTransition = (nextStep: KYSStep) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const handleLookupNIN = async () => {
    if (nin.trim().length < 11) {
      showToast('NIN must be 11 digits', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<{ success: boolean; data?: KYCData; message?: string }>('/kyc/lookup', { nin: nin.trim() });
      if (res.success && res.data) {
        setKycData(res.data);
        animateTransition('confirm');
      } else {
        showToast(res.message || 'NIN lookup failed', 'error');
      }
    } catch (e: any) {
      showToast(e?.message || 'Failed to verify NIN', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    animateTransition('submitting');
    setLoading(true);
    try {
      await api.post('/kyc/verify', { nin: nin.trim(), kyc_data: kycData });
      showToast('KYC verification submitted successfully', 'success');
      await refreshUser();
      router.back();
    } catch (e: any) {
      showToast(e?.message || 'KYC verification failed', 'error');
      animateTransition('nin');
    } finally {
      setLoading(false);
    }
  };

  const renderIntro = () => (
    <Animated.View style={{ opacity: fadeAnim, alignItems: 'center', padding: spacing[6] }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary[600] + '20', justifyContent: 'center', alignItems: 'center', marginBottom: spacing[4] }}>
        <Ionicons name="shield-checkmark" size={40} color={colors.primary[600]} />
      </View>
      <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.gray[900], textAlign: 'center' }}>Identity Verification</Text>
      <Text style={{ fontSize: fontSize.base, color: colors.gray[500], textAlign: 'center', marginTop: spacing[2], lineHeight: 22 }}>
        Verify your identity to unlock full access. You'll need your National Identification Number (NIN).
      </Text>
      <View style={{ backgroundColor: isDark ? colors.gray[700] : colors.gray[50], borderRadius: borderRadius.xl, padding: spacing[4], marginTop: spacing[6], width: '100%' }}>
        <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[2] }}>Benefits</Text>
        {['Create marketplace listings', 'Transfer device ownership', 'Increased trust & credibility', 'Priority support'].map((b, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[1] }}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary[500]} />
            <Text style={{ fontSize: fontSize.sm, color: colors.gray[600] }}>{b}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity
        onPress={() => animateTransition('nin')}
        style={{ marginTop: spacing[6], backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, height: 48, width: '100%', justifyContent: 'center', alignItems: 'center' }}
      >
        <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>Get Started</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: spacing[3] }}>
        <Text style={{ color: colors.gray[500], fontSize: fontSize.sm }}>Do this later</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderNINEntry = () => (
    <Animated.View style={{ opacity: fadeAnim, padding: spacing[6] }}>
      <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[1] }}>Enter NIN</Text>
      <Text style={{ fontSize: fontSize.base, color: colors.gray[500], marginBottom: spacing[6] }}>Enter your 11-digit National Identification Number</Text>
      <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[1] }}>NIN</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48, marginBottom: spacing[4] }}>
        <Ionicons name="id-card-outline" size={20} color={colors.gray[400]} />
        <TextInput
          style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
          placeholder="00000000000"
          placeholderTextColor={colors.gray[400]}
          value={nin} onChangeText={setNin}
          keyboardType="number-pad" maxLength={11}
        />
      </View>
      <TouchableOpacity
        onPress={handleLookupNIN}
        disabled={loading || nin.trim().length < 11}
        style={{ backgroundColor: loading || nin.trim().length < 11 ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="search" size={20} color="#fff" />}
        <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Verifying...' : 'Verify NIN'}</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderConfirm = () => (
    <Animated.View style={{ opacity: fadeAnim, padding: spacing[6] }}>
      <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[1] }}>Confirm Details</Text>
      <Text style={{ fontSize: fontSize.base, color: colors.gray[500], marginBottom: spacing[6] }}>Please confirm your identity details</Text>
      <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], borderWidth: 1, borderColor: colors.gray[200] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>First Name</Text>
          <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.gray[900] }}>{kycData?.first_name || 'N/A'}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>Last Name</Text>
          <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.gray[900] }}>{kycData?.last_name || 'N/A'}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>Date of Birth</Text>
          <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.gray[900] }}>{kycData?.date_of_birth || 'N/A'}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing[3], marginTop: spacing[6] }}>
        <TouchableOpacity
          onPress={() => animateTransition('nin')}
          style={{ flex: 1, backgroundColor: colors.gray[100], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ color: colors.gray[700], fontSize: fontSize.base, fontWeight: '600' }}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => animateTransition('selfie')}
          style={{ flex: 1, backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderSelfie = () => (
    <Animated.View style={{ opacity: fadeAnim, padding: spacing[6] }}>
      <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[1] }}>Selfie Verification</Text>
      <Text style={{ fontSize: fontSize.base, color: colors.gray[500], marginBottom: spacing[6] }}>Take a clear selfie to complete verification</Text>
      <View style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: spacing[6] }}>
        <Ionicons name="camera-outline" size={60} color={colors.gray[400]} />
      </View>
      <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], textAlign: 'center', marginBottom: spacing[4] }}>
        Ensure your face is clearly visible and well-lit
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing[3] }}>
        <TouchableOpacity
          onPress={() => animateTransition('confirm')}
          style={{ flex: 1, backgroundColor: colors.gray[100], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ color: colors.gray[700], fontSize: fontSize.base, fontWeight: '600' }}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => animateTransition('review')}
          style={{ flex: 1, backgroundColor: colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>Take Photo</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderReview = () => (
    <Animated.View style={{ opacity: fadeAnim, padding: spacing[6] }}>
      <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.gray[900], marginBottom: spacing[1] }}>Review & Submit</Text>
      <Text style={{ fontSize: fontSize.base, color: colors.gray[500], marginBottom: spacing[6] }}>Review your information before submitting</Text>
      <View style={{ backgroundColor: isDark ? colors.gray[800] : '#fff', borderRadius: borderRadius.xl, padding: spacing[4], borderWidth: 1, borderColor: colors.gray[200], marginBottom: spacing[4] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>NIN</Text>
          <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.gray[900] }}>{nin}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.gray[100] }}>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>Name</Text>
          <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.gray[900] }}>{kycData?.first_name} {kycData?.last_name}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}>
          <Text style={{ fontSize: fontSize.base, color: colors.gray[500] }}>Selfie</Text>
          <Text style={{ fontSize: fontSize.base, fontWeight: '500', color: colors.primary[600] }}>Attached ✓</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={handleVerify}
        disabled={loading}
        style={{ backgroundColor: loading ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark" size={20} color="#fff" />}
        <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Submitting...' : 'Submit Verification'}</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderStep = () => {
    switch (step) {
      case 'intro': return renderIntro();
      case 'nin': return renderNINEntry();
      case 'confirm': return renderConfirm();
      case 'selfie': return renderSelfie();
      case 'review': return renderReview();
      case 'submitting': return (
        <View style={{ padding: spacing[6], alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={{ marginTop: spacing[4], fontSize: fontSize.base, color: colors.gray[600] }}>Submitting verification...</Text>
        </View>
      );
      default: return renderIntro();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <View style={{ backgroundColor: colors.primary[600], padding: spacing[6], paddingTop: 60 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing[3] }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: '#fff', flex: 1 }}>KYC Verification</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing[2], marginTop: spacing[4] }}>
          {['intro', 'nin', 'confirm', 'selfie', 'review'].map((s, i) => (
            <View key={s} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: step === s ? '#fff' : 'rgba(255,255,255,0.3)' }} />
          ))}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{renderStep()}</ScrollView>
    </SafeAreaView>
  );
}
