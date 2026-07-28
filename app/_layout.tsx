import '../src/global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../src/contexts/AuthContext';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { CartProvider } from '../src/contexts/CartContext';
import { ToastProvider } from '../src/contexts/ToastContext';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { useTheme } from '../src/contexts/ThemeContext';

function RootLayoutContent() {
  const { isDark } = useTheme();

  return (
    <ErrorBoundary>
      <CartProvider>
        <ToastProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="device/register" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="device/[id]" />
            <Stack.Screen name="device/check" />
            <Stack.Screen name="device/bulk-register" />
            <Stack.Screen name="device/verification-status" />
            <Stack.Screen name="marketplace/[id]" />
            <Stack.Screen name="marketplace/create" />
            <Stack.Screen name="marketplace/cart" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="marketplace/checkout" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="marketplace/inbox" />
            <Stack.Screen name="payment/index" />
            <Stack.Screen name="payment/checkout" />
            <Stack.Screen name="payment/history" />
            <Stack.Screen name="payment/transactions" />
            <Stack.Screen name="payment/confirm" />
            <Stack.Screen name="payment/add-method" />
            <Stack.Screen name="payment/select-method" />
            <Stack.Screen name="payment/callback" />
            <Stack.Screen name="transfer/index" />
            <Stack.Screen name="transfer/new" />
            <Stack.Screen name="reports/index" />
            <Stack.Screen name="reports/[id]" />
            <Stack.Screen name="reports/create" />
            <Stack.Screen name="reports/found" />
            <Stack.Screen name="reports/missing" />
            <Stack.Screen name="reports/new" />
            <Stack.Screen name="search/index" />
            <Stack.Screen name="settings/index" />
            <Stack.Screen name="notifications/index" />
            <Stack.Screen name="privacy/index" />
            <Stack.Screen name="profile/index" />
            <Stack.Screen name="profile/edit" />
            <Stack.Screen name="profile/change-password" />
            <Stack.Screen name="kyc/index" />
            <Stack.Screen name="otp/index" />
            <Stack.Screen name="business/index" />
            <Stack.Screen name="business/register" />
            <Stack.Screen name="business/listings" />
            <Stack.Screen name="business/buyer-orders" />
            <Stack.Screen name="business/seller-orders" />
            <Stack.Screen name="business/payout-settings" />
            <Stack.Screen name="admin/index" />
            <Stack.Screen name="admin/devices/index" />
            <Stack.Screen name="admin/devices/[id]" />
            <Stack.Screen name="admin/users" />
            <Stack.Screen name="admin/reports/index" />
            <Stack.Screen name="admin/reports/[id]" />
            <Stack.Screen name="admin/analytics" />
            <Stack.Screen name="admin/audit" />
            <Stack.Screen name="admin/alerts" />
            <Stack.Screen name="admin/categories" />
            <Stack.Screen name="admin/settings" />
            <Stack.Screen name="admin/transfers" />
            <Stack.Screen name="admin/lea" />
            <Stack.Screen name="admin/marketplace" />
            <Stack.Screen name="admin/revenue" />
            <Stack.Screen name="admin/fraud-alerts" />
            <Stack.Screen name="verify-nin" />
            <Stack.Screen name="verify-cac" />
            <Stack.Screen name="mfa-challenge" />
            <Stack.Screen name="device-recovery" />
            <Stack.Screen name="lea/index" />
            <Stack.Screen name="lea/cases/index" />
            <Stack.Screen name="lea/cases/[id]" />
            <Stack.Screen name="lea/alerts" />
            <Stack.Screen name="lea/communication" />
            <Stack.Screen name="lea/recovery" />
            <Stack.Screen name="lea/search" />
            <Stack.Screen name="lea/settings" />
            <Stack.Screen name="lea/transfers" />
            <Stack.Screen name="lea/devices/[id]" />
            <Stack.Screen name="business/onboarding" />
            <Stack.Screen name="business/onboardings" />
            <Stack.Screen name="business/verification" />
            <Stack.Screen name="device/check-report" />
            <Stack.Screen name="marketplace/thread/[id]" />
            <Stack.Screen name="terms/index" />
            <Stack.Screen name="cookies/index" />
          </Stack>
        </ToastProvider>
      </CartProvider>
    </ErrorBoundary>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <RootLayoutContent />
      </ThemeProvider>
    </AuthProvider>
  );
}
