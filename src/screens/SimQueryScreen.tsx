import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, SafeAreaView, Platform, StatusBar, Image,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import ActionButton from '../components/ActionButton';
import { queryCustomerApi } from '../services/api';

export default function SimQueryScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [customerData, setCustomerData] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);

  const handleQuery = async () => {
    if (!phoneNumber.trim() || phoneNumber.length < 5) {
      Alert.alert('Error', 'Enter a valid phone number');
      return;
    }

    setIsQuerying(true);
    try {
      const response = await queryCustomerApi(phoneNumber.trim());
      console.log('Query response:', response);

      if (response.found) {
        setCustomerData(response);
        setShowResults(true);
      } else {
        Alert.alert('Not Found', response.message || 'No customer found with this number');
        setShowResults(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not query customer');
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.headerText} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>SIM Query</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 100 }}>
          
          {/* Search Card */}
          <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="search-outline" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Search Registration</Text>
            </View>
            <Text style={[styles.sectionDesc, { color: colors.textLight }]}>Enter a phone number to view full registration details.</Text>
            <Text style={[styles.label, { color: colors.textLight }]}>Phone Number</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
              value={phoneNumber}
              onChangeText={(t) => { setPhoneNumber(t); setShowResults(false); }}
              keyboardType="phone-pad"
              placeholder="Enter full number (e.g. 030536373)"
              placeholderTextColor={colors.textMuted}
            />
            <ActionButton
              title={isQuerying ? 'SEARCHING...' : 'Search'}
              onPress={handleQuery}
              icon="search-outline"
              loading={isQuerying}
              style={{ marginTop: 15 }}
            />
          </View>

          {/* Results */}
          {showResults && customerData && (
            <>
              {/* Personal Information */}
              <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="person-outline" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Information</Text>
                </View>

                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>First Name</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.firstName || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Middle Name</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.middleName || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Last Name</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.lastName || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Father's Name</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.fatherName || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Family Name</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.familyName || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Gender</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.gender || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Date of Birth</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.dateOfBirth || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Nationality</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.nationality || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomWidth: 0 }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Address</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.street || '-'}</Text></View>
              </View>
              
              {/* ID Information */}
              <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="card-outline" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>ID Information</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>ID Type</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.idType || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>NIN Number</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.ninNumber || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomWidth: 0 }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Year of Birth</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.yearOfBirth || '-'}</Text></View>
              </View>

              {/* SIM Information */}
              <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="hardware-chip-outline" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>SIM Information</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomColor: colors.border }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>IMSI</Text><Text style={[styles.detailValue, { color: colors.text }]}>{customerData.imsi || '-'}</Text></View>
                <View style={[styles.detailRow, { borderBottomWidth: 0 }]}><Text style={[styles.detailLabel, { color: colors.textLight }]}>Phone Number</Text><Text style={[styles.detailValue, { color: colors.text }]}>{phoneNumber}</Text></View>
              </View>

              {/* Photos */}
              {(customerData.personalPhoto || customerData.idFrontImage || customerData.idBackImage) && (
                <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                  <View style={styles.sectionHeader}>
                    <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
                      <Ionicons name="images-outline" size={20} color={colors.primary} />
                    </View>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Photos</Text>
                  </View>

                  {customerData.personalPhoto && customerData.personalPhoto.length > 10 && (
                    <View style={styles.photoSection}>
                      <Text style={[styles.photoLabel, { color: colors.textLight }]}>Personal Photo</Text>
                      <Image source={{ uri: customerData.personalPhoto }} style={[styles.photoImage, { backgroundColor: colors.inputBg }]} resizeMode="contain" />
                    </View>
                  )}

                  {customerData.idFrontImage && customerData.idFrontImage.length > 10 && (
                    <View style={styles.photoSection}>
                      <Text style={[styles.photoLabel, { color: colors.textLight }]}>ID Card Front</Text>
                      <Image source={{ uri: customerData.idFrontImage }} style={[styles.photoImage, { backgroundColor: colors.inputBg }]} resizeMode="contain" />
                    </View>
                  )}

                  {customerData.idBackImage && customerData.idBackImage.length > 10 && (
                    <View style={styles.photoSection}>
                      <Text style={[styles.photoLabel, { color: colors.textLight }]}>ID Card Back</Text>
                      <Image source={{ uri: customerData.idBackImage }} style={[styles.photoImage, { backgroundColor: colors.inputBg }]} resizeMode="contain" />
                    </View>
                  )}
                </View>
              )}
            </>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 18, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 10 : 50 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },

  sectionCard: { borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 18, gap: 10 },
  sectionIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  sectionDesc: { fontSize: 13, marginBottom: 16, lineHeight: 18 },

  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderRadius: 12, padding: 14, fontSize: 15, borderWidth: 1 },

  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1 },
  detailLabel: { fontSize: 14, flex: 1 },
  detailValue: { fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right' },

  photoSection: { marginBottom: 16 },
  photoLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  photoImage: { width: '100%', height: 200, borderRadius: 12 },
});