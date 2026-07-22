import { useState } from 'react';
import { View, Text, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { fontSize, spacing } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function PasswordResetScreen() {
  const { colors, isDark } = useTheme();
  const { token } = useLocalSearchParams<{ token: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleReset = async () => {
    if (!password || password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.white }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: spacing[6], left: spacing[6], width: 40, height: 40, borderRadius: 20, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center', zIndex: 10 }}>
        <Ionicons name="arrow-back" size={22} color={colors.gray[600]} />
      </TouchableOpacity>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: fontSize['4xl'], fontWeight: '700', color: colors.primary[600], textAlign: 'center' }}>
          Prove Ownership
        </Text>
        <Text style={{ fontSize: fontSize.lg, color: colors.gray[500], textAlign: 'center', marginTop: 8, marginBottom: 40 }}>
          {done ? 'Password updated' : 'Set new password'}
        </Text>

        {done ? (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>✅</Text>
            <Text style={{ fontSize: fontSize.md, color: colors.gray[600], textAlign: 'center', marginBottom: 24 }}>
              Your password has been reset successfully.
            </Text>
            <Button title="Sign In" onPress={() => router.replace('/(auth)/login')} />
          </View>
        ) : (
          <>
            <Input label="New Password" placeholder="Min. 6 characters" value={password} onChangeText={setPassword} secureTextEntry />
            <Input label="Confirm Password" placeholder="Repeat password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
            <Button title="Reset Password" onPress={handleReset} loading={loading} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
