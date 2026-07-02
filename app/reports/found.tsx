import { useState } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { colors } from '../../src/constants/theme';

export default function FoundDeviceScreen() {
  const [imei, setImei] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [location, setLocation] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!imei.trim() && !serialNumber.trim()) {
      Alert.alert('Error', 'Enter IMEI or serial number');
      return;
    }

    setLoading(true);
    try {
      await api.post('/found-device', {
        imei: imei.trim() || undefined,
        serial_number: serialNumber.trim() || undefined,
        found_location: location.trim(),
        contact_info: contactInfo.trim(),
        description: description.trim(),
      });
      Alert.alert('Thank You', 'The found device report has been submitted. The owner will be notified if the device is registered.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray[50] }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={{ flex: 1 }}>
        <ScreenHeader title="Report Found Device" subtitle="Help return a device to its owner" />
        <View style={{ padding: 16 }}>
          <Input label="IMEI (if visible)" placeholder="15-digit IMEI" value={imei} onChangeText={setImei} keyboardType="number-pad" />
          <Input label="Serial Number" placeholder="Device serial number" value={serialNumber} onChangeText={setSerialNumber} />
          <Input label="Where did you find it?" placeholder="Location details" value={location} onChangeText={setLocation} />
          <Input label="Your Contact Info" placeholder="Email or phone for the owner to reach you" value={contactInfo} onChangeText={setContactInfo} />
          <Input label="Additional Details" placeholder="Describe the device, condition, etc." value={description} onChangeText={setDescription} multiline style={{ minHeight: 80, textAlignVertical: 'top' as any }} />
          <Button title="Submit Found Report" onPress={handleSubmit} loading={loading} icon="🤝" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
