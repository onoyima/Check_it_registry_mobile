import { useState } from 'react';
import { View, Text, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { colors, fontSize } from '../../src/constants/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Enter your email address');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSent(true);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.white }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: fontSize['4xl'], fontWeight: '700', color: colors.primary[600], textAlign: 'center' }}>
          Check It
        </Text>
        <Text style={{ fontSize: fontSize.lg, color: colors.gray[500], textAlign: 'center', marginTop: 8, marginBottom: 40 }}>
          {sent ? 'Check your email' : 'Reset your password'}
        </Text>

        {sent ? (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>✉️</Text>
            <Text style={{ fontSize: fontSize.md, color: colors.gray[600], textAlign: 'center', marginBottom: 24 }}>
              If an account exists for {email}, you'll receive a password reset link shortly.
            </Text>
            <Button title="Back to Login" onPress={() => router.replace('/(auth)/login')} variant="outline" />
          </View>
        ) : (
          <>
            <Input
              label="Email"
              placeholder="your@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Button title="Send Reset Link" onPress={handleSubmit} loading={loading} />
            <Button title="Back to Login" onPress={() => router.back()} variant="ghost" style={{ marginTop: 12 }} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
