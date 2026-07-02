import { useState } from 'react';
import { View, Text, Image, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { colors, fontSize, spacing } from '../../src/constants/theme';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      router.replace('/(tabs)/dashboard');
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.white }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing['2xl'] }}>
        <View style={{ marginBottom: spacing['3xl'], alignItems: 'center' }}>
          <Image
            source={require('../../assets/logo.png')}
            style={{ width: 80, height: 80, marginBottom: spacing.md }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: fontSize['4xl'], fontWeight: '700', color: colors.primary[600] }}>Check It</Text>
          <Text style={{ fontSize: fontSize.xl, color: colors.gray[500], marginTop: spacing.sm }}>
            Create your account
          </Text>
        </View>

        <Input label="Full Name" placeholder="John Doe" value={name} onChangeText={setName} />
        <Input label="Email" placeholder="your@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Password" placeholder="Min. 6 characters" value={password} onChangeText={setPassword} secureTextEntry containerStyle={{ marginBottom: spacing['2xl'] }} />

        <Button title="Create Account" onPress={handleRegister} loading={loading} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing['2xl'] }}>
          <Text style={{ color: colors.gray[500] }}>Already have an account? </Text>
          <Link href="/(auth)/login" style={{ color: colors.primary[600], fontWeight: '600' }}>
            Sign In
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
