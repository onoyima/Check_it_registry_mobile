import { View, ActivityIndicator, Text } from 'react-native';
import { colors } from '../constants/theme';

export function LoadingScreen({ message = 'Loading...' }: { message?: string }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
      <ActivityIndicator size="large" color={colors.primary[600]} />
      <Text style={{ marginTop: 12, fontSize: 14, color: colors.gray[500] }}>{message}</Text>
    </View>
  );
}
