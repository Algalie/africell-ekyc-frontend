import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, SafeAreaView, Platform, StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import ActionButton from '../components/ActionButton';
import { queryMsisdnApi } from '../services/api';

export default function MsisdnInfoScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [msisdnData, setMsisdnData] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);

  const handleQuery = async () => {
    if (!phoneNumber.trim() || phoneNumber.length < 5) {
      Alert.alert('Error', 'Enter a valid phone number');
      return;
    }
    setIsQuerying(true);
    try {
      const response = await queryMsisdnApi(phoneNumber.trim());
      if (response.success) { setMsisdnData(response.data); setShowResults(true); }
      else { Alert.alert('Not Found', 'MSISDN not found'); }
    } catch (error) { Alert.alert('Error', 'Could not query MSISDN'); }
    finally { setIsQuerying(false); }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.headerText} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>MSISDN Info</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 100 }}>
          <View style={styles.content}>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Display MSISDN</Text>
              <Text style={[styles.cardSubtitle, { color: colors.textLight }]}>Enter a phone number to view MSISDN information.</Text>
              <Text style={[styles.label, { color: colors.textLight }]}>Phone Number</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                value={phoneNumber}
                onChangeText={(t) => { setPhoneNumber(t); setShowResults(false); }}
                keyboardType="phone-pad"
                placeholder="Enter full number (e.g. 030536373)"
                placeholderTextColor={colors.textMuted}
              />
              <ActionButton title={isQuerying ? 'SEARCHING...' : 'Search'} onPress={handleQuery} icon="search-outline" loading={isQuerying} style={{ marginTop: 15 }} />
            </View>

            {showResults && msisdnData && (
              <View style={[styles.card, { backgroundColor: colors.card }]}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="phone-portrait-outline" size={22} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>MSISDN Details</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomColor: colors.borderLight }]}>
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>MSISDN:</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{msisdnData.msisdn || '-'}</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomColor: colors.borderLight }]}>
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>IMSI:</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{msisdnData.imsi || '-'}</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomColor: colors.borderLight }]}>
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Status:</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{msisdnData.sim_status || '-'}</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomColor: colors.borderLight }]}>
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Activation:</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{msisdnData.activation_date || '-'}</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                  <Text style={[styles.detailLabel, { color: colors.textLight }]}>Customer:</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{msisdnData.customer_name || '-'}</Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 15 : 50 },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  scrollView: { flex: 1 },
  content: { padding: 16 },
  card: { borderRadius: 16, padding: 20, marginBottom: 16, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 6 },
  cardSubtitle: { fontSize: 14, marginBottom: 15 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  input: { borderRadius: 10, paddingHorizontal: 15, paddingVertical: 12, fontSize: 16, borderWidth: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '600' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1 },
  detailLabel: { fontSize: 14, flex: 1 },
  detailValue: { fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right' },
});