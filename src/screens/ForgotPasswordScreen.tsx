import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

import { sendPasswordResetOtpApi, verifyOtpApi, resetPasswordApi } from '../services/api';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendOtp = async () => {
    if (!username.trim()) { Alert.alert('Error', 'Enter username'); return; }
    if (!mobileNumber.trim()) { Alert.alert('Error', 'Enter mobile number'); return; }
    setIsSending(true);
    try {
      const response = await sendPasswordResetOtpApi(username.trim(), 'agent');
      if (response.otpCode) { console.log('PASSWORD RESET OTP:', response.otpCode); setStep(2); }
      else { Alert.alert('Error', 'User not found'); }
    } catch (error) { Alert.alert('Error', 'Could not send OTP'); }
    finally { setIsSending(false); }
  };

  if (step === 2) return <OtpVerifyScreen username={username} onBack={() => setStep(1)} onVerified={() => setStep(3)} colors={colors} />;
  if (step === 3) return <ResetPasswordScreen username={username} onBack={() => router.replace('/login')} colors={colors} />;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: colors.primary }]}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={colors.headerText} /></TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Forgot Password</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.content}>
          <View style={[styles.logoCard, { backgroundColor: colors.card }]}>
            <Image source={require('../../assets/images/africellLogo.png')} style={styles.logo} resizeMode="contain" />
          </View>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="lock-closed-outline" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Reset Password</Text>
            <Text style={[styles.subtitle, { color: colors.textLight }]}>Enter your username and mobile number to receive a verification code.</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Ionicons name="person-outline" size={20} color={colors.primary} style={styles.inputIcon} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Username" placeholderTextColor={colors.textMuted} value={username} onChangeText={setUsername} autoCapitalize="none" />
            </View>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Ionicons name="phone-portrait-outline" size={20} color={colors.primary} style={styles.inputIcon} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Mobile Number" placeholderTextColor={colors.textMuted} value={mobileNumber} onChangeText={setMobileNumber} keyboardType="phone-pad" />
            </View>
            <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }, isSending && styles.buttonDisabled]} onPress={handleSendOtp} disabled={isSending}>
              <Text style={styles.buttonText}>{isSending ? 'SENDING...' : 'Send OTP'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ============================================
// OTP VERIFY SCREEN
// ============================================
const OtpVerifyScreen = ({ username, onBack, onVerified, colors }: { username: string; onBack: () => void; onVerified: () => void; colors: any }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<Array<TextInput | null>>([]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) { interval = setInterval(() => { setTimer((prev) => { if (prev <= 1) { setCanResend(true); return 0; } return prev - 1; }); }, 1000); }
    return () => { if (interval) clearInterval(interval); };
  }, []);

  const handleOtpChange = async (text: string, index: number) => {
    if (text.length > 1) return;
    const newOtp = [...otp]; newOtp[index] = text; setOtp(newOtp);
    if (text && index < 5) inputs.current[index + 1]?.focus();
    if (index === 5 && text) {
      const fullOtp = newOtp.join(''); setIsVerifying(true);
      try {
        const response = await verifyOtpApi(username.trim(), 'agent', fullOtp, 'password_reset');
        if (response.success) { onVerified(); }
        else { Alert.alert('Error', response.message || 'Invalid OTP'); setOtp(['', '', '', '', '', '']); inputs.current[0]?.focus(); }
      } catch (error) { Alert.alert('Error', 'Verification failed'); setOtp(['', '', '', '', '', '']); inputs.current[0]?.focus(); }
      finally { setIsVerifying(false); }
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    try { const response = await sendPasswordResetOtpApi(username.trim(), 'agent'); console.log('NEW OTP:', response.otpCode); setTimer(60); setCanResend(false); setOtp(['', '', '', '', '', '']); inputs.current[0]?.focus(); Alert.alert('Code Resent', 'New code sent.'); }
    catch (error) { Alert.alert('Error', 'Could not resend'); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: colors.primary }]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={colors.headerText} /></TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Verify OTP</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.content}>
          <View style={[styles.logoCard, { backgroundColor: colors.card }]}>
            <Image source={require('../../assets/images/africellLogo.png')} style={styles.logo} resizeMode="contain" />
          </View>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="key-outline" size={36} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Enter OTP Code</Text>
            <Text style={[styles.subtitle, { color: colors.textLight }]}>Code sent to your mobile number</Text>
            <View style={otpStyles.otpRow}>
              {otp.map((digit, index) => (
                <TextInput key={index} ref={(ref) => { inputs.current[index] = ref; }} style={[otpStyles.otpBox, { borderColor: colors.border, backgroundColor: colors.inputBg }, digit && { borderColor: colors.primary, backgroundColor: colors.primaryLight }]} value={digit} onChangeText={(text) => handleOtpChange(text, index)} keyboardType="numeric" maxLength={1} selectTextOnFocus editable={!isVerifying} caretHidden={true} />
              ))}
            </View>
            {isVerifying && <Text style={{ color: colors.primary, marginBottom: 10 }}>Verifying...</Text>}
            <View style={{ marginBottom: 15, minHeight: 40, justifyContent: 'center', alignItems: 'center' }}>
              {canResend ? (
                <TouchableOpacity onPress={handleResend} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primaryLight, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 }}>
                  <Ionicons name="refresh-outline" size={18} color={colors.primary} /><Text style={{ color: colors.primary, fontWeight: '600' }}>Resend Code</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ionicons name="time-outline" size={16} color={colors.textMuted} /><Text style={{ color: colors.textMuted }}>Resend in {timer}s</Text></View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// ============================================
// RESET PASSWORD SCREEN
// ============================================
const ResetPasswordScreen = ({ username, onBack, colors }: { username: string; onBack: () => void; colors: any }) => {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    if (!newPassword) { Alert.alert('Error', 'Enter new password'); return; }
    if (newPassword.length < 4) { Alert.alert('Error', 'Password must be at least 4 characters'); return; }
    if (newPassword !== confirmPassword) { Alert.alert('Error', 'Passwords do not match'); return; }
    setIsResetting(true);
    try {
      const response = await resetPasswordApi(username.trim(), 'agent', '000000', newPassword);
      if (response.success) { Alert.alert('Success', 'Password reset! Please login with your new password.', [{ text: 'OK', onPress: () => router.replace('/login') }]); }
      else { Alert.alert('Error', response.message); }
    } catch (error) { Alert.alert('Error', 'Could not reset password'); }
    finally { setIsResetting(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: colors.primary }]}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={colors.headerText} /></TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>New Password</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.content}>
          <View style={[styles.logoCard, { backgroundColor: colors.card }]}>
            <Image source={require('../../assets/images/africellLogo.png')} style={styles.logo} resizeMode="contain" />
          </View>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="shield-checkmark-outline" size={40} color={colors.success} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Set New Password</Text>
            <Text style={[styles.subtitle, { color: colors.textLight }]}>Enter your new password below.</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.primary} style={styles.inputIcon} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="New Password" placeholderTextColor={colors.textMuted} value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showNew} />
              <TouchableOpacity onPress={() => setShowNew(!showNew)}><Ionicons name={showNew ? "eye-outline" : "eye-off-outline"} size={20} color={colors.primary} /></TouchableOpacity>
            </View>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.primary} style={styles.inputIcon} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Confirm Password" placeholderTextColor={colors.textMuted} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showConfirm} />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}><Ionicons name={showConfirm ? "eye-outline" : "eye-off-outline"} size={20} color={colors.primary} /></TouchableOpacity>
            </View>
            <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }, isResetting && styles.buttonDisabled]} onPress={handleReset} disabled={isResetting}>
              <Text style={styles.buttonText}>{isResetting ? 'RESETTING...' : 'Reset Password'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const otpStyles = StyleSheet.create({
  otpRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  otpBox: { width: 46, height: 55, borderWidth: 2, borderRadius: 12, textAlign: 'center', fontSize: 22, fontWeight: 'bold' },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', paddingBottom: 100 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 15 : 50 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  logoCard: { borderRadius: 20, padding: 15, alignSelf: 'center', marginBottom: 25, width: 100, height: 100, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  logo: { width: 65, height: 65 },
  card: { borderRadius: 20, padding: 25, alignItems: 'center', elevation: 10 },
  iconCircle: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: 25 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, marginBottom: 15, paddingHorizontal: 15, borderWidth: 1 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 16 },
  button: { borderRadius: 12, paddingVertical: 16, width: '100%', marginTop: 10 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', textAlign: 'center', fontSize: 18, fontWeight: 'bold' },
});