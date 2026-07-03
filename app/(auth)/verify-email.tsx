import { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { fontSize, spacing } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function EmailVerificationScreen() {
  const { colors, isDark } = useTheme();
  const { token } = useLocalSearchParams<{ token: string }>();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (token) verifyEmail();
    else {
      setStatus('error');
      setMessage('No verification token provided');
    }
  }, [token]);

  const verifyEmail = async () => {
    try {
      await api.post('/auth/verify-email', { token });
      setStatus('success');
      setMessage('Email verified successfully!');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Verification failed');
    }
  };

  if (status === 'loading') return <LoadingScreen message="Verifying your email..." />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: spacing[6], left: spacing[6], width: 40, height: 40, borderRadius: 20, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center', zIndex: 10 }}>
        <Ionicons name="arrow-back" size={22} color={colors.gray[600]} />
      </TouchableOpacity>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing['2xl'] }}>
      <Image
        source={require('../../assets/logo.png')}
        style={{ width: 64, height: 64, marginBottom: spacing['2xl'] }}
        resizeMode="contain"
      />
      <Text style={{ fontSize: 64, marginBottom: spacing.lg }}>{status === 'success' ? '✅' : '❌'}</Text>
      <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: colors.gray[800], textAlign: 'center' }}>
        {status === 'success' ? 'Email Verified' : 'Verification Failed'}
      </Text>
      <Text style={{ fontSize: fontSize.md, color: colors.gray[500], textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing['3xl'] }}>
        {message}
      </Text>
      <Button title="Continue to Login" onPress={() => router.replace('/(auth)/login')} />
      </View>
    </View>
  );
}
