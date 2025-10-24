import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import axios from 'axios';

const PhoneVerificationScreen = ({ navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const codeInputRef = useRef(null);

  const handleSendCode = async () => {
    if (!phoneNumber.match(/^0[7-9][0-9]{9}$/)) {
      Alert.alert('Error', 'Please enter a valid Nigerian phone number');
      return;
    }

    try {
      // Format phone number to international format
      const formattedPhone = `+234${phoneNumber.slice(1)}`;

      const response = await axios.post('/api/auth/send-verification', {
        phoneNumber: formattedPhone
      });

      if (response.data.success) {
        setIsCodeSent(true);
        startCountdown(120); // 2 minutes
        Alert.alert('Success', 'Verification code sent to your phone');
        codeInputRef.current?.focus();
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send code');
    }
  };

  const startCountdown = (seconds) => {
    setCountdown(seconds);
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerifyCode = async () => {
    if (verificationCode.length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit verification code');
      return;
    }

    try {
      const response = await axios.post('/api/auth/verify-phone', {
        phoneNumber: `+234${phoneNumber.slice(1)}`,
        code: verificationCode
      });

      if (response.data.success) {
        navigation.navigate('CompleteProfile', {
          phoneNumber: `+234${phoneNumber.slice(1)}`,
          token: response.data.token
        });
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Verification failed');
    }
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Verify Your Phone</Text>
        <Text style={styles.subtitle}>
          We'll send a verification code to your phone number
        </Text>

        {!isCodeSent ? (
          <View style={styles.phoneSection}>
            <View style={styles.phoneInputContainer}>
              <Text style={styles.countryCode}>+234</Text>
              <TextInput
                style={styles.phoneInput}
                placeholder="801 234 5678"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                maxLength={11}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.sendButton,
                (!phoneNumber.match(/^0[7-9][0-9]{9}$/) || countdown > 0) && styles.disabledButton
              ]}
              onPress={handleSendCode}
              disabled={!phoneNumber.match(/^0[7-9][0-9]{9}$/) || countdown > 0}
            >
              <Text style={styles.sendButtonText}>
                {countdown > 0 ? `Resend in ${formatCountdown(countdown)}` : 'Send Code'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.codeSection}>
            <Text style={styles.codeLabel}>
              Enter the 6-digit code sent to +234{phoneNumber.slice(1)}
            </Text>

            <TextInput
              ref={codeInputRef}
              style={styles.codeInput}
              placeholder="123456"
              keyboardType="number-pad"
              value={verificationCode}
              onChangeText={setVerificationCode}
              maxLength={6}
              textAlign="center"
              autoFocus
            />

            <TouchableOpacity
              style={[
                styles.verifyButton,
                verificationCode.length !== 6 && styles.disabledButton
              ]}
              onPress={handleVerifyCode}
              disabled={verificationCode.length !== 6}
            >
              <Text style={styles.verifyButtonText}>Verify Code</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resendLink}
              onPress={handleSendCode}
              disabled={countdown > 0}
            >
              <Text style={[
                styles.resendText,
                countdown > 0 && styles.resendDisabled
              ]}>
                {countdown > 0 ? `Resend code in ${formatCountdown(countdown)}` : 'Resend code'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 40,
  },
  phoneSection: {
    alignItems: 'center',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
    height: 60,
  },
  countryCode: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 10,
  },
  phoneInput: {
    flex: 1,
    color: '#fff',
    fontSize: 18,
  },
  sendButton: {
    backgroundColor: '#ff6b35',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#666',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  codeSection: {
    alignItems: 'center',
  },
  codeLabel: {
    color: '#ccc',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  codeInput: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    borderRadius: 12,
    padding: 15,
    width: 200,
    marginBottom: 20,
  },
  verifyButton: {
    backgroundColor: '#ff6b35',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendLink: {
    padding: 10,
  },
  resendText: {
    color: '#ff6b35',
    fontSize: 14,
  },
  resendDisabled: {
    color: '#666',
  },
});

export default PhoneVerificationScreen;