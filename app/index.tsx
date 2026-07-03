import { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated, Image, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useAuth } from '../src/contexts/AuthContext';
import { useTheme } from '../src/contexts/ThemeContext';
import { useCart } from '../src/contexts/CartContext';
import { themeColors, spacing, fontSize, borderRadius } from '../src/constants/theme';

interface DeviceResult {
  id: number;
  brand: string;
  model: string;
  status: string;
  is_verified: boolean;
  imei?: string;
  color?: string;
  storage?: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { itemCount } = useCart();
  const { width } = useWindowDimensions();
  const [imei, setImei] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DeviceResult | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (user) {
      router.replace('/(tabs)/dashboard');
    }
  }, [user]);

  const handleCheck = useCallback(async () => {
    if (!imei.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.get<DeviceResult | DeviceResult[]>(`/api/public-check?imei=${imei.trim()}`);
      const data = Array.isArray(res) ? (res.length > 0 ? res[0] : null) : res;
      if (data) {
        setResult(data);
        Animated.parallel([
          Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]).start();
      } else {
        setError('No device found with that IMEI.');
      }
    } catch (e: any) {
      setError(e?.message || 'Check failed. Try again.');
    } finally {
      setLoading(false);
    }
  }, [imei]);

  const statusColor = (s: string) => {
    switch (s?.toLowerCase()) {
      case 'lost': case 'stolen': return colors.red[500];
      case 'found': case 'verified': return colors.green[500];
      default: return colors.gray[500];
    }
  };

  const statusBgColor = (s: string) => {
    switch (s?.toLowerCase()) {
      case 'lost': case 'stolen': return isDark ? '#450a0a' : '#FEF2F2';
      case 'found': case 'verified': return isDark ? '#052e16' : '#F0FDF4';
      default: return colors.gray[50];
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing[6] }}>
        <Image source={require('../assets/logo.png')} style={{ width: 120, height: 120, marginTop: spacing[4] }} resizeMode="contain" />
        <Text style={{ fontSize: fontSize['2xl'], fontWeight: '700', color: '#fff', textAlign: 'center' }}>
          Check It Registry
        </Text>
        <Text style={{ fontSize: fontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: spacing[2], textAlign: 'center', marginBottom: spacing[8] }}>
          Verify the status of any device
        </Text>

        <View style={{ width: '100%', backgroundColor: colors.white, borderRadius: borderRadius.xl, padding: spacing[6], shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: colors.gray[700], marginBottom: spacing[2] }}>Enter IMEI Number</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.gray[300], borderRadius: borderRadius.lg, paddingHorizontal: spacing[4], height: 48 }}>
            <Ionicons name="phone-portrait-outline" size={20} color={colors.gray[400]} />
            <TextInput style={{ flex: 1, marginLeft: spacing[3], fontSize: fontSize.base, color: colors.gray[900] }}
              placeholder="000000000000000" placeholderTextColor={colors.gray[400]}
              value={imei} onChangeText={setImei} keyboardType="number-pad" maxLength={15} />
            {imei.length > 0 && (
              <TouchableOpacity onPress={() => setImei('')}>
                <Ionicons name="close-circle" size={20} color={colors.gray[400]} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={handleCheck}
            disabled={loading || !imei.trim()}
            style={{ backgroundColor: loading || !imei.trim() ? colors.gray[300] : colors.primary[600], borderRadius: borderRadius.lg, height: 48, justifyContent: 'center', alignItems: 'center', marginTop: spacing[4], flexDirection: 'row', gap: spacing[2] }}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="search" size={20} color="#fff" />}
            <Text style={{ color: '#fff', fontSize: fontSize.base, fontWeight: '600' }}>{loading ? 'Checking...' : 'Check Device'}</Text>
          </TouchableOpacity>

          {error && (
            <View style={{ marginTop: spacing[4], padding: spacing[3], backgroundColor: '#FEF2F2', borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: colors.red[500] }}>
              <Text style={{ color: themeColors.red, fontSize: fontSize.sm }}>{error}</Text>
            </View>
          )}

          {result && (
            <Animated.View style={{ marginTop: spacing[4], padding: spacing[4], backgroundColor: statusBgColor(result.status), borderRadius: borderRadius.lg, borderLeftWidth: 3, borderLeftColor: statusColor(result.status), opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: colors.gray[900] }}>{result.brand} {result.model}</Text>
                <View style={{ paddingHorizontal: spacing[2], paddingVertical: spacing[1], borderRadius: borderRadius.full, backgroundColor: statusBgColor(result.status) }}>
                  <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color: statusColor(result.status), textTransform: 'capitalize' }}>{result.status}</Text>
                </View>
              </View>
              {result.imei && <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing[1] }}>IMEI: {result.imei}</Text>}
              <Text style={{ fontSize: fontSize.sm, color: colors.gray[500], marginTop: spacing[1] }}>{result.is_verified ? 'Verified ✓' : 'Not verified'}</Text>
            </Animated.View>
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: spacing[4], marginTop: spacing[8], width: '100%' }}>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: borderRadius.lg, paddingVertical: spacing[3], alignItems: 'center' }}>
            <Ionicons name="log-in-outline" size={22} color="#fff" />
            <Text style={{ color: '#fff', fontSize: fontSize.sm, fontWeight: '600', marginTop: spacing[1] }}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={{ flex: 1, backgroundColor: colors.white, borderRadius: borderRadius.lg, paddingVertical: spacing[3], alignItems: 'center' }}>
            <Ionicons name="person-add-outline" size={22} color={colors.primary[600]} />
            <Text style={{ color: colors.primary[600], fontSize: fontSize.sm, fontWeight: '600', marginTop: spacing[1] }}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
