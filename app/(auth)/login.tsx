import { useState } from 'react';
import { View, Text, Image, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { colors, fontSize, spacing } from '../../src/constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      Alert.alert('Login Failed', err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.white }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing['2xl'] }}>
        <View style={{ alignItems: 'center', marginBottom: spacing['3xl'] }}>
          <Image
            source={require('../../assets/logo.png')}
            style={{ width: 80, height: 80, marginBottom: spacing.md }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: fontSize['4xl'], fontWeight: '700', color: colors.primary[600] }}>Check It</Text>
          <Text style={{ fontSize: fontSize.xl, color: colors.gray[500], marginTop: spacing.sm }}>Smart Device Registry</Text>
        </View>

        <Input label="Email" placeholder="your@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Password" placeholder="Enter your password" value={password} onChangeText={setPassword} secureTextEntry />

        <Link href="/(auth)/forgot-password" style={{ alignSelf: 'flex-end', marginBottom: 24, color: colors.primary[600], fontSize: fontSize.sm }}>
          Forgot Password?
        </Link>

        <Button title="Sign In" onPress={handleLogin} loading={loading} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
          <Text style={{ color: colors.gray[500] }}>Don't have an account? </Text>
          <Link href="/(auth)/register" style={{ color: colors.primary[600], fontWeight: '600' }}>Sign Up</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
