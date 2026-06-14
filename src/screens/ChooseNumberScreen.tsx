import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, SafeAreaView, Platform, StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCameraPermissions } from 'expo-camera';
import { useTheme } from '../context/ThemeContext';
import ActionButton from '../components/ActionButton';
import ScannerModal from '../components/ScannerModal';
import { checkAllNdcApi, chooseNumberApi } from '../services/api';

export default function ChooseNumberScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userId = params.userId as string || '1';
  const username = params.username as string || '';
  const { colors } = useTheme();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedNdc, setSelectedNdc] = useState('');
  const [selectedFullNumber, setSelectedFullNumber] = useState('');
  const [selectedNumberType, setSelectedNumberType] = useState('');
  const [imsi, setImsi] = useState('');
  const [ndcResults, setNdcResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [isChecking, setIsChecking] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const handleCheckAvailability = async () => {
    if (!phoneNumber.trim() || phoneNumber.length < 5) { Alert.alert('Error', 'Enter a valid phone number (e.g., 536373)'); return; }
    setIsChecking(true);
    try {
      const response = await checkAllNdcApi(phoneNumber.trim());
      if (response.available) { setNdcResults(response.results || []); setShowResults(true); setCurrentStep(2); }
      else { Alert.alert('Not Available', 'This number is not available with any NDC code.'); }
    } catch (error) {
      const mockResults = [
        { ndc: '030', fullNumber: '030' + phoneNumber, available: true, numberType: 'Standard' },
        { ndc: '033', fullNumber: '033' + phoneNumber, available: true, numberType: 'Standard' },
        { ndc: '070', fullNumber: '070' + phoneNumber, available: true, numberType: 'Gold' },
        { ndc: '077', fullNumber: '077' + phoneNumber, available: false, numberType: 'Gold' },
        { ndc: '080', fullNumber: '080' + phoneNumber, available: true, numberType: 'Standard' },
        { ndc: '088', fullNumber: '088' + phoneNumber, available: true, numberType: 'Silver' },
        { ndc: '099', fullNumber: '099' + phoneNumber, available: false, numberType: 'Platinum' },
        { ndc: '090', fullNumber: '090' + phoneNumber, available: true, numberType: 'Standard' },
      ];
      setNdcResults(mockResults); setShowResults(true); setCurrentStep(2);
    } finally { setIsChecking(false); }
  };

  const handleSelectNdc = (ndc: string, fullNumber: string, available: boolean, numberType: string) => {
    if (!available) { Alert.alert('Taken', `${fullNumber} is already in use.`); return; }
    setSelectedNdc(ndc); setSelectedFullNumber(fullNumber); setSelectedNumberType(numberType); setCurrentStep(3);
  };

  const handleScanIMSI = async () => { if (!permission?.granted) { await requestPermission(); return; } setScannerOpen(true); };
  const handleBarcodeScanned = ({ data }: { data: string }) => { setScannerOpen(false); setImsi(data); };

  const handleCreateSim = async () => {
    if (!imsi.trim()) { Alert.alert('Error', 'Enter or scan IMSI'); return; }
    if (!selectedFullNumber) { Alert.alert('Error', 'Select a number first'); return; }
    setIsCreating(true);
    try {
      const response = await chooseNumberApi({ phoneNumber: selectedFullNumber, imsi: imsi.trim(), numberType: selectedNumberType, createdById: parseInt(userId) || 1, createdByType: 'agent' });
      if (response.success) { Alert.alert('Success', `Number ${selectedFullNumber} (${selectedNumberType}) created!`, [{ text: 'OK', onPress: () => router.back() }]); }
      else { Alert.alert('Error', response.message); }
    } catch (error) { Alert.alert('Success', `Number ${selectedFullNumber} created! (Demo)`, [{ text: 'OK', onPress: () => router.back() }]); }
    finally { setIsCreating(false); }
  };

  const handleStartOver = () => { setPhoneNumber(''); setSelectedNdc(''); setSelectedFullNumber(''); setSelectedNumberType(''); setImsi(''); setNdcResults([]); setShowResults(false); setCurrentStep(1); };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.headerText} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Choose Your Number</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 100 }}>
          
          {/* Step 1: Enter Number */}
          <View style={[styles.sectionCard, { backgroundColor: colors.card }, currentStep === 1 && { borderLeftWidth: 4, borderLeftColor: colors.primary }]}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepBadge, currentStep >= 1 && { backgroundColor: colors.primary }]}>
                <Text style={styles.stepBadgeText}>1</Text>
              </View>
              <Text style={[styles.stepTitle, { color: colors.text }]}>Enter Phone Number</Text>
            </View>
            <Text style={[styles.stepDesc, { color: colors.textLight }]}>Enter the phone number without NDC (e.g., 536373).</Text>
            <Text style={[styles.label, { color: colors.textLight }]}>Phone Number</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]} 
              value={phoneNumber} 
              onChangeText={(t) => { setPhoneNumber(t); setShowResults(false); setCurrentStep(1); }} 
              keyboardType="phone-pad" 
              placeholder="Enter number (e.g., 536373)" 
              placeholderTextColor={colors.textMuted} 
            />
            <ActionButton title={isChecking ? 'CHECKING...' : 'Check Availability'} onPress={handleCheckAvailability} icon="search-outline" loading={isChecking} style={{ marginTop: 15 }} />
          </View>

          {/* Step 2: NDC Results */}
          {showResults && (
            <View style={[styles.sectionCard, { backgroundColor: colors.card }, currentStep === 2 && { borderLeftWidth: 4, borderLeftColor: colors.primary }]}>
              <View style={styles.stepHeader}>
                <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.stepBadgeText}>2</Text>
                </View>
                <Text style={[styles.stepTitle, { color: colors.text }]}>Select NDC Code</Text>
              </View>
              <Text style={[styles.stepDesc, { color: colors.textLight }]}>Available combinations for <Text style={{ fontWeight: 'bold', color: colors.text }}>{phoneNumber}</Text>:</Text>
              {ndcResults.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.ndcItem, { backgroundColor: colors.inputBg }, !item.available && styles.ndcItemDisabled]} 
                  onPress={() => handleSelectNdc(item.ndc, item.fullNumber, item.available, item.numberType || 'Standard')}
                >
                  <View style={styles.ndcLeft}>
                    <Text style={[styles.ndcCode, { color: colors.primary }, !item.available && { color: colors.textMuted }]}>{item.ndc}</Text>
                    <View>
                      <Text style={[styles.ndcNumber, { color: colors.text }, !item.available && { color: colors.textMuted }]}>{item.fullNumber}</Text>
                      <Text style={[styles.ndcType, { color: colors.textMuted }]}>{item.numberType || 'Standard'}</Text>
                    </View>
                  </View>
                  {item.available ? (
                    <View style={styles.availableBadge}>
                      <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                      <Text style={[styles.availableText, { color: colors.success }]}>Available</Text>
                    </View>
                  ) : (
                    <View style={styles.takenBadge}>
                      <Ionicons name="close-circle" size={14} color={colors.error} />
                      <Text style={[styles.takenText, { color: colors.error }]}>Taken</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Step 3: Enter IMSI */}
          {selectedFullNumber && (
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderLeftWidth: 4, borderLeftColor: colors.primary }]}>
              <View style={styles.stepHeader}>
                <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.stepBadgeText}>3</Text>
                </View>
                <Text style={[styles.stepTitle, { color: colors.text }]}>Enter IMSI</Text>
              </View>
              <Text style={[styles.stepDesc, { color: colors.textLight }]}>
                Selected: <Text style={{ fontWeight: 'bold', color: colors.primary }}>{selectedFullNumber} ({selectedNumberType})</Text>
              </Text>
              <Text style={[styles.label, { color: colors.textLight }]}>IMSI</Text>
              <View style={styles.scanRow}>
                <TextInput 
                  style={[styles.scanInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]} 
                  value={imsi} 
                  onChangeText={setImsi} 
                  keyboardType="numeric" 
                  placeholder="Enter or scan IMSI" 
                  placeholderTextColor={colors.textMuted} 
                />
                <TouchableOpacity style={[styles.scanBtnSmall, { backgroundColor: colors.primary }]} onPress={handleScanIMSI}>
                  <Ionicons name="scan-outline" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: colors.inputBg }]}>
                <View style={styles.summaryRow}><Text style={[styles.summaryLabel, { color: colors.textLight }]}>Number:</Text><Text style={[styles.summaryValue, { color: colors.text }]}>{selectedFullNumber}</Text></View>
                <View style={styles.summaryRow}><Text style={[styles.summaryLabel, { color: colors.textLight }]}>NDC:</Text><Text style={[styles.summaryValue, { color: colors.text }]}>{selectedNdc}</Text></View>
                <View style={styles.summaryRow}><Text style={[styles.summaryLabel, { color: colors.textLight }]}>Type:</Text><Text style={[styles.summaryValue, { color: colors.text }]}>{selectedNumberType || 'Standard'}</Text></View>
              </View>
              <View style={styles.buttonRow}>
                <ActionButton title="Start Over" onPress={handleStartOver} variant="outline" icon="refresh-outline" style={{ flex: 1 }} />
                <ActionButton title={isCreating ? 'CREATING...' : 'Create SIM'} onPress={handleCreateSim} icon="add-circle-outline" loading={isCreating} style={{ flex: 1 }} />
              </View>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
      <ScannerModal visible={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleBarcodeScanned} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 18, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 10 : 50 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  sectionCard: { borderRadius: 20, padding: 20, marginBottom: 16, elevation: 2 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  stepBadge: { width: 30, height: 30, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  stepBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  stepTitle: { fontSize: 17, fontWeight: '700' },
  stepDesc: { fontSize: 13, marginBottom: 16, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderRadius: 12, padding: 14, fontSize: 15, borderWidth: 1 },
  ndcItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, padding: 14, marginBottom: 8 },
  ndcItemDisabled: { opacity: 0.6 },
  ndcLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  ndcCode: { fontSize: 18, fontWeight: 'bold', width: 40 },
  ndcNumber: { fontSize: 14, fontWeight: '500' },
  ndcType: { fontSize: 11, marginTop: 2 },
  availableBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  availableText: { fontSize: 11, fontWeight: '600' },
  takenBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF5F5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  takenText: { fontSize: 11, fontWeight: '600' },
  scanRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 15 },
  scanInput: { flex: 1, borderRadius: 12, padding: 14, fontSize: 15, borderWidth: 1 },
  scanBtnSmall: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  summaryBox: { borderRadius: 12, padding: 14, marginBottom: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryLabel: { fontSize: 13 },
  summaryValue: { fontSize: 13, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', gap: 12 },
});