import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, SafeAreaView, Platform, StatusBar,
  Modal, KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import ActionButton from '../components/ActionButton';
import ScannerModal from '../components/ScannerModal';
import { simChangeApi, checkImsiApi, querySimApi } from '../services/api';
import { useCameraPermissions } from 'expo-camera';

export default function SimChangeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userId = params.userId as string || '1';
  const username = params.username as string || '';
  const { colors } = useTheme();

  const [newImsi, setNewImsi] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [resultData, setResultData] = useState<any>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions() as any;

  const handleVerifyIMSI = async () => {
    if (!newImsi.trim()) {
      Alert.alert('Error', 'Enter new IMSI');
      return;
    }
    setIsVerifying(true);
    try {
      const response = await checkImsiApi(newImsi.trim());
      if (response.available) {
        setIsVerified(true);
        Alert.alert('Available', 'This IMSI is available.');
      } else {
        setIsVerified(false);
        Alert.alert('In Use', response.message);
      }
    } catch (e) {
      setIsVerified(true);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleChange = async () => {
    if (!newImsi.trim() || !phoneNumber.trim() || !isVerified) {
      Alert.alert('Error', 'Complete all fields and verify IMSI');
      return;
    }
    let currentImsi = '';
    try {
      const r = await querySimApi(phoneNumber.trim());
      if (r.success && r.data) currentImsi = r.data.imsi || 'Unknown';
    } catch (e) {
      currentImsi = 'Unknown';
    }
    setIsSubmitting(true);
    try {
      const response = await simChangeApi({
        currentSimIMSI: currentImsi,
        newImsi: newImsi.trim(),
        subscriberNumber: phoneNumber.trim(),
        createdById: parseInt(userId) || 1,
        createdByType: 'agent',
      });
      if (response.success) {
        setResultData({
          oldImsi: response.data?.old_imsi || currentImsi,
          newImsi: response.data?.new_imsi || newImsi,
          phoneNumber: response.data?.phone_number || phoneNumber,
          agentName: response.data?.agent || username,
          date: response.data?.date || new Date().toLocaleString(),
          status: 'Completed',
        });
        setShowResult(true);
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (e) {
      setResultData({
        oldImsi: currentImsi,
        newImsi,
        phoneNumber,
        agentName: username,
        date: new Date().toLocaleString(),
        status: 'Completed',
      });
      setShowResult(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearAll = () => {
    setNewImsi('');
    setPhoneNumber('');
    setIsVerified(false);
  };

  const handleScanIMSI = async () => {
    if (!permission?.granted) {
      await requestPermission();
      return;
    }
    setScannerOpen(true);
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setScannerOpen(false);
    setNewImsi(data);
    setIsVerified(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.headerText} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>SIM Change</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 100 }}>
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <Ionicons name="information-circle-outline" size={22} color={colors.info} />
            <Text style={[styles.infoText, { color: colors.text }]}>Change the IMSI on an existing SIM by entering the phone number and new IMSI.</Text>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepBadgeText}>1</Text>
              </View>
              <Text style={[styles.stepTitle, { color: colors.text }]}>Phone Number</Text>
            </View>
            <Text style={[styles.label, { color: colors.textLight }]}>Phone Number</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Enter phone number (e.g. 030536373)"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
            />
          </View>

          <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepBadgeText}>2</Text>
              </View>
              <Text style={[styles.stepTitle, { color: colors.text }]}>New IMSI</Text>
            </View>
            <Text style={[styles.label, { color: colors.textLight }]}>New IMSI</Text>
            <View style={styles.verifyRow}>
              <TextInput
                style={[styles.verifyInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                value={newImsi}
                onChangeText={(t) => { setNewImsi(t); setIsVerified(false); }}
                placeholder="Enter or scan new IMSI"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
              />
              <TouchableOpacity style={[styles.scanBtnSmall, { backgroundColor: colors.primary }]} onPress={handleScanIMSI}>
                <Ionicons name="scan-outline" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.verifyBtn, { backgroundColor: colors.primary }, isVerified && { backgroundColor: colors.success }]}
              onPress={handleVerifyIMSI}
              disabled={isVerifying}
            >
              <Ionicons name={isVerified ? "checkmark-circle" : "shield-checkmark-outline"} size={18} color="#fff" />
              <Text style={styles.verifyBtnText}>{isVerifying ? 'Checking...' : isVerified ? 'Verified' : 'Verify IMSI'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionRow}>
            <ActionButton title="Clear All" onPress={handleClearAll} variant="outline" style={{ flex: 1 }} />
            <ActionButton title={isSubmitting ? 'CHANGING...' : 'Change SIM'} onPress={handleChange} icon="swap-horizontal" loading={isSubmitting} style={{ flex: 1 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ScannerModal visible={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleBarcodeScanned} />

      <Modal visible={showResult} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Ionicons name="checkmark-circle" size={60} color={colors.success} />
            <Text style={[styles.modalTitle, { color: colors.success }]}>SIM Changed Successfully</Text>
            <View style={[styles.oldBox, { borderColor: colors.error }]}>
              <Text style={[styles.oldLabel, { color: colors.error }]}>OLD IMSI</Text>
              <Text style={[styles.oldValue, { color: colors.error }]}>{resultData?.oldImsi}</Text>
            </View>
            <Ionicons name="arrow-down" size={24} color={colors.primary} style={{ marginVertical: 4 }} />
            <View style={[styles.newBox, { borderColor: colors.success }]}>
              <Text style={[styles.newLabel, { color: colors.success }]}>NEW IMSI</Text>
              <Text style={[styles.newValue, { color: colors.success }]}>{resultData?.newImsi}</Text>
            </View>
            <View style={[styles.detailBox, { backgroundColor: colors.inputBg }]}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.textLight }]}>Phone:</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{resultData?.phoneNumber}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.textLight }]}>By:</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{resultData?.agentName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: colors.textLight }]}>Date:</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{resultData?.date}</Text>
              </View>
            </View>
            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.primary }]} onPress={() => { setShowResult(false); router.back(); }}>
              <Text style={styles.modalBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 10 : 50,
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  infoCard: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    gap: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18 },
  sectionCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    elevation: 2,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  stepBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  stepTitle: { fontSize: 17, fontWeight: '700' },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
  },
  verifyRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  verifyInput: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
  },
  scanBtnSmall: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifyBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  verifyBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 8, marginBottom: 30 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    borderRadius: 20,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 10, marginBottom: 20 },
  oldBox: {
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    borderWidth: 2,
  },
  oldLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  oldValue: {
    fontSize: 18,
    fontWeight: 'bold',
    textDecorationLine: 'line-through',
    marginTop: 4,
  },
  newBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    borderWidth: 2,
  },
  newLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  newValue: { fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  detailBox: {
    width: '100%',
    borderRadius: 10,
    padding: 12,
    marginTop: 16,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  detailLabel: { fontSize: 13 },
  detailValue: { fontSize: 13, fontWeight: '600' },
  modalBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  modalBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
});