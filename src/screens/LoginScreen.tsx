import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Image, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Animated, Dimensions,
  Alert, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { APP_NAME, APP_VERSION } from '../constants/data';
import { loginApi, sendOtpApi, verifyOtpLoginApi } from '../services/api';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [login, setLogin] = useState(''); const [password, setPassword] = useState('');
  const [mpin, setMpin] = useState(''); const [showPassword, setShowPassword] = useState(false);
  const [showMpin, setShowMpin] = useState(false); const [isLoading, setIsLoading] = useState(false);
  const [authMethod, setAuthMethod] = useState<'mpin' | 'otp'>('mpin');
  const [showOtpPage, setShowOtpPage] = useState(false);
  const [otpDeliveryMethod, setOtpDeliveryMethod] = useState<'mobile' | 'email' | null>(null);
  const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
  const [userMobile, setUserMobile] = useState(''); const [userEmail, setUserEmail] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const mpinRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => { Animated.parallel([Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }), Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true })]).start(); }, []);

  const handleMpinChange = (text: string, index: number) => { if (text.length > 1) return; const a = mpin.padEnd(6, ' ').split(''); a[index] = text; setMpin(a.join('').replace(/\s/g, '').substring(0, 6)); if (text && index < 3) mpinRefs.current[index + 1]?.focus(); };
  const handleMpinKeyPress = (key: string, index: number) => { if (key === 'Backspace' && !mpin[index] && index > 0) mpinRefs.current[index - 1]?.focus(); };

  const handleLogin = async () => {
    if (!login || !password) { Alert.alert('Error', 'Please fill in all fields'); return; }
    if (authMethod === 'mpin' && mpin.length < 4) { Alert.alert('Error', 'Please enter your complete MPIN'); return; }
    setIsLoading(true);
    try {
      if (authMethod === 'mpin') { const r = await loginApi(login.trim(), password, mpin.trim()); if (r.success) router.replace({ pathname: '/dashboard', params: { username: r.fullName, userId: r.userId, userType: r.userType, role: r.role } }); else Alert.alert('Login Failed', r.message || 'Invalid credentials'); }
      else { const r = await loginApi(login.trim(), password, '000000'); if (r.message?.includes('MPIN') || r.success) setShowDeliveryPopup(true); else Alert.alert('Login Failed', 'Invalid username or password'); }
    } catch (e: any) { Alert.alert('Connection Error', 'Could not connect to server.'); }
    finally { setIsLoading(false); }
  };

  const handleSendOtp = async (method: 'mobile' | 'email') => { setShowDeliveryPopup(false); setOtpDeliveryMethod(method); try { const r = await sendOtpApi(login.trim(), 'agent'); console.log('OTP:', r.otpCode); setUserMobile(r.mobile || '******1111'); setUserEmail(r.email || 'user@email.com'); setShowOtpPage(true); } catch (e) { Alert.alert('Error', 'Could not send OTP.'); } };

  if (showOtpPage) return <OtpPage loginUsername={login} onBack={() => setShowOtpPage(false)} deliveryMethod={otpDeliveryMethod!} contactInfo={otpDeliveryMethod === 'mobile' ? userMobile : userEmail} onVerified={(fn: string, uid: number, ut: string, rl: string) => { setShowOtpPage(false); router.replace({ pathname: '/dashboard', params: { username: fn, userId: uid, userType: ut, role: rl } }); }} colors={colors} />;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: colors.primary }]}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
        <Animated.View style={[styles.mainContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.headerSection}>
            <Text style={[styles.welcomeText, { color: colors.headerSubtext }]}>Welcome to</Text>
            <Text style={[styles.appTitle, { color: colors.headerText }]}>{APP_NAME}</Text>
            <Text style={[styles.versionText, { color: colors.headerSubtext }]}>Version {APP_VERSION}</Text>
          </View>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={styles.logoContainer}><Image source={require('../../assets/images/africellLogo.png')} style={styles.logoImage} resizeMode="contain" /></View>
            <Text style={[styles.loginTitle, { color: colors.text }]}>Sign In</Text>
            <View style={[styles.toggleRow, { backgroundColor: colors.inputBg }]}>
              <TouchableOpacity style={[styles.toggleBtn, authMethod === 'mpin' && { backgroundColor: colors.primary }]} onPress={() => setAuthMethod('mpin')}><Ionicons name="keypad" size={18} color={authMethod === 'mpin' ? '#fff' : colors.textMuted} /><Text style={[styles.toggleText, { color: authMethod === 'mpin' ? '#fff' : colors.textMuted }]}>MPIN</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.toggleBtn, authMethod === 'otp' && { backgroundColor: colors.primary }]} onPress={() => setAuthMethod('otp')}><Ionicons name="phone-portrait" size={18} color={authMethod === 'otp' ? '#fff' : colors.textMuted} /><Text style={[styles.toggleText, { color: authMethod === 'otp' ? '#fff' : colors.textMuted }]}>OTP</Text></TouchableOpacity>
            </View>
            <View style={[styles.inputWrapper, { backgroundColor: colors.inputBg, borderColor: colors.border }]}><Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} /><TextInput style={[styles.input, { color: colors.text }]} placeholder="Username" placeholderTextColor={colors.textMuted} value={login} onChangeText={setLogin} autoCapitalize="none" /></View>
            <View style={[styles.inputWrapper, { backgroundColor: colors.inputBg, borderColor: colors.border }]}><Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} style={styles.inputIcon} /><TextInput style={[styles.input, { color: colors.text }]} placeholder="Password" placeholderTextColor={colors.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} /><TouchableOpacity onPress={() => setShowPassword(!showPassword)}><Ionicons name={showPassword ? "eye" : "eye-off"} size={18} color={colors.textMuted} /></TouchableOpacity></View>
            {authMethod === 'mpin' && (
              <View style={styles.mpinSection}>
                <Text style={[styles.mpinLabel, { color: colors.textLight }]}>MPIN</Text>
                <View style={styles.mpinRow}>{[0,1,2,3].map((i) => (<View key={i} style={[styles.mpinBox, { borderColor: mpin[i] ? colors.primary : colors.border, backgroundColor: mpin[i] ? colors.primaryLight : colors.inputBg }]}><TextInput ref={(ref) => { mpinRefs.current[i] = ref; }} style={[styles.mpinInput, { color: colors.text }]} value={mpin[i]||''} onChangeText={(t) => handleMpinChange(t, i)} onKeyPress={({ nativeEvent }) => handleMpinKeyPress(nativeEvent.key, i)} keyboardType="numeric" maxLength={1} secureTextEntry={!showMpin} selectTextOnFocus /></View>))}<TouchableOpacity onPress={() => setShowMpin(!showMpin)}><Ionicons name={showMpin?"eye":"eye-off"} size={20} color={colors.textMuted} /></TouchableOpacity></View>
                <Text style={[styles.mpinHint, { color: colors.textMuted }]}>Enter your 6-digit MPIN</Text>
              </View>
            )}
            <TouchableOpacity style={[styles.loginBtn, { backgroundColor: colors.primary }, isLoading && styles.loginBtnDisabled]} onPress={handleLogin} disabled={isLoading}><Text style={styles.loginBtnText}>{isLoading ? 'Please wait...' : authMethod === 'otp' ? 'Send OTP' : 'Sign In'}</Text></TouchableOpacity>
            <View style={styles.linksRow}>
              <TouchableOpacity onPress={() => router.push('/forgotpassword')}><Text style={[styles.linkText, { color: colors.primary }]}>Forgot Password?</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/offlineregistration')}><Text style={[styles.linkText, { color: colors.warning }]}>Offline Mode</Text></TouchableOpacity>
            </View>
          </View>
          <Text style={[styles.footerText, { color: colors.headerSubtext }]}>Powered by Africell SL</Text>
          <Text style={[styles.footerSubtext, { color: colors.headerSubtext }]}>Secure & Trusted eKYC Solution</Text>
        </Animated.View>
      </ScrollView>
      {showDeliveryPopup && (
        <View style={styles.popupOverlay}><View style={[styles.popupCard, { backgroundColor: colors.card }]}><View style={styles.popupIconCircle}><Ionicons name="shield-checkmark" size={36} color={colors.success} /></View><Text style={[styles.popupTitle, { color: colors.text }]}>Identity Verified</Text><Text style={[styles.popupSubtitle, { color: colors.textLight }]}>Receive OTP via</Text>
        <TouchableOpacity style={[styles.popupOption, { backgroundColor: colors.inputBg }]} onPress={() => handleSendOtp('mobile')}><View style={[styles.popupOptionIcon, { backgroundColor: colors.primaryLight }]}><Ionicons name="phone-portrait-outline" size={24} color={colors.primary} /></View><View style={styles.popupOptionText}><Text style={[styles.popupOptionTitle, { color: colors.text }]}>Mobile Number</Text><Text style={[styles.popupOptionSub, { color: colors.textLight }]}>Receive code via SMS</Text></View></TouchableOpacity>
        <TouchableOpacity style={[styles.popupOption, { backgroundColor: colors.inputBg }]} onPress={() => handleSendOtp('email')}><View style={[styles.popupOptionIcon, { backgroundColor: colors.primaryLight }]}><Ionicons name="mail-outline" size={24} color={colors.primary} /></View><View style={styles.popupOptionText}><Text style={[styles.popupOptionTitle, { color: colors.text }]}>Email</Text><Text style={[styles.popupOptionSub, { color: colors.textLight }]}>Receive code via Email</Text></View></TouchableOpacity>
        <TouchableOpacity onPress={() => setShowDeliveryPopup(false)}><Text style={[styles.popupCancelText, { color: colors.textMuted }]}>Cancel</Text></TouchableOpacity></View></View>
      )}
    </KeyboardAvoidingView>
  );
}

const OtpPage = ({ loginUsername, onBack, deliveryMethod, contactInfo, onVerified, colors }: any) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']); const inputs = useRef<Array<TextInput | null>>([]);
  const [isVerifying, setIsVerifying] = useState(false); const [timer, setTimer] = useState(60); const [canResend, setCanResend] = useState(false);
  useEffect(() => { let i: NodeJS.Timeout; if (timer > 0) i = setInterval(() => { setTimer((p) => { if (p <= 1) { setCanResend(true); return 0; } return p - 1; }); }, 1000); return () => { if (i) clearInterval(i); }; }, []);
  const handleOtpChange = async (text: string, index: number) => { if (text.length > 1) return; const n = [...otp]; n[index] = text; setOtp(n); if (text && index < 5) inputs.current[index + 1]?.focus(); if (index === 5 && text) { const f = n.join(''); setIsVerifying(true); try { const r = await verifyOtpLoginApi(loginUsername.trim(), 'agent', f); if (r.success) onVerified(r.fullName, r.userId, r.userType, r.role); else { Alert.alert('Error', r.message || 'Invalid OTP'); setOtp(['', '', '', '', '', '']); inputs.current[0]?.focus(); } } catch (e) { Alert.alert('Error'); setOtp(['', '', '', '', '', '']); inputs.current[0]?.focus(); } finally { setIsVerifying(false); } } };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: colors.primary }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 15 : 50 }}><TouchableOpacity onPress={onBack} style={{ padding: 5 }}><Ionicons name="arrow-back" size={24} color={colors.headerText} /></TouchableOpacity><Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.headerText }}>Verification</Text><View style={{ width: 40 }} /></View>
        <View style={{ flex: 1, justifyContent: 'center' }}><View style={{ backgroundColor: colors.card, borderRadius: 24, padding: 30, alignItems: 'center' }}><View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}><Ionicons name={deliveryMethod === 'mobile' ? 'phone-portrait' : 'mail'} size={36} color={colors.primary} /></View><Text style={{ fontSize: 22, fontWeight: 'bold', color: colors.text, marginBottom: 8 }}>Enter Verification Code</Text><Text style={{ fontSize: 13, fontWeight: 'bold', color: colors.primary, marginBottom: 20 }}>{contactInfo}</Text><View style={{ flexDirection: 'row', gap: 8, marginBottom: 15 }}>{otp.map((d: string, i: number) => (<TextInput key={i} ref={(ref) => { inputs.current[i] = ref; }} style={{ width: 44, height: 52, borderWidth: 2, borderColor: d ? colors.primary : colors.border, borderRadius: 10, textAlign: 'center', fontSize: 20, fontWeight: 'bold', color: colors.text, backgroundColor: d ? colors.primaryLight : colors.inputBg }} value={d} onChangeText={(t) => handleOtpChange(t, i)} keyboardType="numeric" maxLength={1} editable={!isVerifying} caretHidden />))}</View>
        {canResend ? <TouchableOpacity onPress={async () => { try { await sendOtpApi(loginUsername.trim(), 'agent'); setTimer(60); setCanResend(false); setOtp(['', '', '', '', '', '']); inputs.current[0]?.focus(); } catch (e) {} }}><Text style={{ color: colors.primary, fontWeight: '600' }}>Resend Code</Text></TouchableOpacity> : <Text style={{ color: colors.textMuted }}>Resend in {timer}s</Text>}</View></View>
        <Text style={{ color: colors.headerSubtext, textAlign: 'center', fontSize: 12, paddingBottom: 30 }}>Powered by Africell SL</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 }, scrollContainer: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 60 : 80, paddingBottom: 40 }, mainContent: { flex: 1, justifyContent: 'center' },
  headerSection: { alignItems: 'center', marginBottom: 20 }, welcomeText: { fontSize: 14, fontWeight: '300' }, appTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 4 }, versionText: { fontSize: 10, marginTop: 2 },
  card: { borderRadius: 20, padding: 20, elevation: 6 }, logoContainer: { alignItems: 'center', marginBottom: 4 }, logoImage: { width: 120, height: 42 }, loginTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 14, marginTop: 2 },
  toggleRow: { borderRadius: 10, padding: 3, marginBottom: 16 }, toggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 8, gap: 5 }, toggleText: { fontSize: 13, fontWeight: '600' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 12, marginBottom: 10, borderWidth: 1, height: 46 }, inputIcon: { marginRight: 8 }, input: { flex: 1, fontSize: 14 },
  mpinSection: { marginBottom: 16, alignItems: 'center' }, mpinLabel: { fontSize: 11, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }, mpinRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mpinBox: { width: 46, height: 50, borderWidth: 2, borderRadius: 12, justifyContent: 'center', alignItems: 'center' }, mpinInput: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', width: '100%' }, mpinHint: { fontSize: 9, marginTop: 6 },
  loginBtn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 2, elevation: 3 }, loginBtnDisabled: { opacity: 0.7 }, loginBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }, linkText: { fontSize: 12, fontWeight: '600' },
  footerText: { textAlign: 'center', fontSize: 12, marginTop: 20, fontWeight: '500' }, footerSubtext: { textAlign: 'center', fontSize: 10, marginTop: 3 },
  popupOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 30, zIndex: 100 },
  popupCard: { borderRadius: 20, padding: 22, width: '100%', alignItems: 'center' }, popupIconCircle: { width: 55, height: 55, borderRadius: 28, backgroundColor: '#E8F5E9', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  popupTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 3 }, popupSubtitle: { fontSize: 13, marginBottom: 16 },
  popupOption: { flexDirection: 'row', alignItems: 'center', width: '100%', padding: 12, borderRadius: 12, marginBottom: 6, gap: 10 }, popupOptionIcon: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  popupOptionText: { flex: 1 }, popupOptionTitle: { fontSize: 14, fontWeight: '600' }, popupOptionSub: { fontSize: 11, marginTop: 1 }, popupCancelText: { fontSize: 13 },
});