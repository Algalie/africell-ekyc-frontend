import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Alert, Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { ID_TYPES, GENDERS, NATIONALITIES } from '../constants/data';
import Dropdown from '../components/Dropdown';
import FormInput from '../components/FormInput';
import ActionButton from '../components/ActionButton';
import PhotoPreview from '../components/PhotoPreview';
import CameraModal from '../components/CameraModal';
import DatePickerModal from '../components/DatePickerModal';
import { CameraType } from '../types';

export default function OfflineRegistrationScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [imsi, setImsi] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [idType, setIdType] = useState('');
  const [showIdTypeDropdown, setShowIdTypeDropdown] = useState(false);
  const [ninNumber, setNinNumber] = useState('');
  const [yearOfBirth, setYearOfBirth] = useState('');
  const [ninVerified, setNinVerified] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [gender, setGender] = useState('');
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [nationality, setNationality] = useState('Sierra Leonean');
  const [showNationalityDropdown, setShowNationalityDropdown] = useState(false);
  const [street, setStreet] = useState('');
  const [personalPhoto, setPersonalPhoto] = useState<string | null>(null);
  const [idCardFront, setIdCardFront] = useState<string | null>(null);
  const [idCardBack, setIdCardBack] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraType, setCameraType] = useState<CameraType>('personal');
  const [cameraFacing, setCameraFacing] = useState<'front' | 'back'>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [isSaving, setIsSaving] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);

  const showNINFields = idType === 'National ID';
  const closeAllDropdowns = () => {
    setShowIdTypeDropdown(false);
    setShowGenderDropdown(false);
    setShowNationalityDropdown(false);
  };

  useEffect(() => {
    (async () => {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const handleCheckNIN = () => {
    if (!ninNumber || ninNumber.length < 5) {
      Alert.alert('Error', 'Enter valid NIN');
      return;
    }
    setNinVerified(true);
    if (!yearOfBirth) setYearOfBirth('1990');
    Alert.alert('NIN Checked', 'Verified locally. Will sync when online.');
  };

  const openCamera = async (type: CameraType) => {
    if (!permission?.granted) {
      await requestPermission();
      return;
    }
    setCameraFacing('back');
    setCameraType(type);
    setShowCamera(true);
  };

  const takePhoto = async (cameraRef: any) => {
    if (cameraRef) {
      try {
        const photo = await cameraRef.takePictureAsync({ quality: 0.5, base64: true });
        setShowCamera(false);
        setCameraFacing('back');
        const base64 = `data:image/jpeg;base64,${photo.base64}`;
        if (cameraType === 'personal') setPersonalPhoto(base64);
        else if (cameraType === 'idFront') setIdCardFront(base64);
        else setIdCardBack(base64);
      } catch (e) {}
    }
  };

  const pickFromGallery = async (type: CameraType) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: type === 'personal' ? [3, 4] : [16, 9],
        quality: 0.5,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        const base64 = `data:image/jpeg;base64,${result.assets[0].base64}`;
        if (type === 'personal') setPersonalPhoto(base64);
        else if (type === 'idFront') setIdCardFront(base64);
        else setIdCardBack(base64);
      }
    } catch (e) {}
  };

  const showPhotoOptions = (type: CameraType) => {
    Alert.alert('Select Photo', 'Choose source', [
      { text: '📷 Camera', onPress: () => openCamera(type) },
      { text: '🖼️ Gallery', onPress: () => pickFromGallery(type) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSaveOffline = async () => {
    if (!firstName || !lastName || !phoneNumber) {
      Alert.alert('Error', 'Fill required fields');
      return;
    }
    setIsSaving(true);
    const offlineData = {
      imsi: imsi || '000000000000000',
      phoneNumber,
      idType: idType || 'National ID',
      ninNumber: ninNumber || '',
      yearOfBirth: yearOfBirth || '',
      firstName,
      middleName: middleName || '',
      lastName,
      fatherName: fatherName || '',
      familyName: familyName || '',
      gender: gender || '',
      dateOfBirth: dateOfBirth || '01/01/2000',
      nationality: nationality || 'Sierra Leonean',
      street: street || '',
      personalPhoto: personalPhoto || '',
      idCardFront: idCardFront || '',
      idCardBack: idCardBack || '',
      createdById: 1,
      createdByType: 'agent',
      isOffline: true,
      savedAt: new Date().toISOString(),
    };
    try {
      const stored = await AsyncStorage.getItem('offlineRegistrations');
      const existing = stored ? JSON.parse(stored) : [];
      existing.push(offlineData);
      await AsyncStorage.setItem('offlineRegistrations', JSON.stringify(existing));
      setSavedOffline(true);
      Alert.alert('Saved Offline', 'Registration saved locally. Will sync when online.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Could not save offline');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearAll = () => {
    Alert.alert('Clear All', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setImsi('');
          setPhoneNumber('');
          setIdType('');
          setNinNumber('');
          setYearOfBirth('');
          setNinVerified(false);
          setFirstName('');
          setMiddleName('');
          setLastName('');
          setFatherName('');
          setFamilyName('');
          setGender('');
          setDateOfBirth('');
          setNationality('Sierra Leonean');
          setStreet('');
          setPersonalPhoto(null);
          setIdCardFront(null);
          setIdCardBack(null);
          setSavedOffline(false);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Offline Registration</Text>
          <View style={styles.offlineBadge}>
            <View style={styles.offlineDot} />
            <Text style={styles.offlineBadgeText}>Offline Mode</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={20} color="#E65100" />
          <Text style={styles.offlineBannerText}>Working offline. Data saves locally and syncs when online.</Text>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name={'sim-outline' as any} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>SIM Information</Text>
          </View>
          <FormInput label="IMSI (Manual Entry)" value={imsi} onChangeText={setImsi} keyboardType="numeric" placeholder="Enter IMSI manually" />
          <FormInput label="Phone Number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="numeric" placeholder="Enter full number (e.g. 030536373)" />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="person-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Information</Text>
          </View>
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.textLight }]}>ID Type</Text>
            <Dropdown items={ID_TYPES} selectedValue={idType} onSelect={setIdType} placeholder="Select ID type" showDropdown={showIdTypeDropdown} setShowDropdown={setShowIdTypeDropdown} onCloseOthers={closeAllDropdowns} />
          </View>
          {showNINFields && (
            <>
              <FormInput label="NIN Number" value={ninNumber} onChangeText={(t) => { setNinNumber(t); setNinVerified(false); }} placeholder="Enter NIN" autoCapitalize="characters" />
              <FormInput label="Year Of Birth" value={yearOfBirth} onChangeText={setYearOfBirth} keyboardType="numeric" maxLength={4} placeholder="Year of birth" />
              <ActionButton title="CHECK NIN (Local)" onPress={handleCheckNIN} icon="checkmark-circle-outline" style={{ marginBottom: 14 }} />
            </>
          )}
          <FormInput label="First Name" value={firstName} onChangeText={setFirstName} placeholder="Enter first name" />
          <FormInput label="Middle Name" value={middleName} onChangeText={setMiddleName} placeholder="Optional" />
          <FormInput label="Last Name" value={lastName} onChangeText={setLastName} placeholder="Enter last name" />
          <FormInput label="Father's Name" value={fatherName} onChangeText={setFatherName} placeholder="Enter father's name" />
          <FormInput label="Family Name" value={familyName} onChangeText={setFamilyName} placeholder="Enter family name" />
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.textLight }]}>Gender</Text>
            <Dropdown items={GENDERS} selectedValue={gender} onSelect={setGender} placeholder="Select gender" showDropdown={showGenderDropdown} setShowDropdown={setShowGenderDropdown} onCloseOthers={closeAllDropdowns} />
          </View>
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.textLight }]}>Date of Birth</Text>
            <TouchableOpacity style={[styles.dateBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]} onPress={() => setShowDatePicker(true)}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
              <Text style={{ color: dateOfBirth ? colors.text : colors.textMuted, marginLeft: 10, fontSize: 14 }}>{dateOfBirth || 'Select date of birth'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.photoGrid}>
            <View style={{ flex: 1 }}><PhotoPreview uri={personalPhoto} onPress={() => showPhotoOptions('personal')} width={100} height={130} label="Personal Photo" /></View>
            <View style={{ flex: 1 }}><PhotoPreview uri={idCardFront} onPress={() => showPhotoOptions('idFront')} width={100} height={130} label="ID Front" /></View>
            <View style={{ flex: 1 }}><PhotoPreview uri={idCardBack} onPress={() => showPhotoOptions('idBack')} width={100} height={130} label="ID Back" /></View>
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="flag-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Nationality</Text>
          </View>
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: colors.textLight }]}>Nationality</Text>
            <Dropdown items={NATIONALITIES} selectedValue={nationality} onSelect={setNationality} placeholder="Select nationality" showDropdown={showNationalityDropdown} setShowDropdown={setShowNationalityDropdown} onCloseOthers={closeAllDropdowns} />
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="home-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Residence Address</Text>
          </View>
          <FormInput label="Street" value={street} onChangeText={setStreet} placeholder="Enter street address" multiline />
        </View>

        <View style={styles.actionRow}>
          <ActionButton title="Clear All" onPress={handleClearAll} variant="outline" icon="trash-outline" style={{ flex: 1 }} />
          <ActionButton
            title={savedOffline ? 'Saved ✓' : 'Save Offline'}
            onPress={handleSaveOffline}
            icon="cloud-download-outline"
            loading={isSaving}
            style={{ flex: 1, backgroundColor: savedOffline ? colors.success : colors.primary }}
          />
        </View>

        {savedOffline && (
          <View style={styles.savedBanner}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={styles.savedText}>Saved locally. Will sync when online.</Text>
          </View>
        )}
      </ScrollView>

      <CameraModal visible={showCamera} cameraType={cameraType} cameraFacing={cameraFacing} onClose={() => { setShowCamera(false); setCameraFacing('back'); }} onFlip={() => setCameraFacing(c => c === 'back' ? 'front' : 'back')} onCapture={takePhoto} />
      <DatePickerModal visible={showDatePicker} onClose={() => setShowDatePicker(false)} onSelect={(date) => { setDateOfBirth(date); setShowDatePicker(false); }} />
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
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 3,
    gap: 5,
  },
  offlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF9800' },
  offlineBadgeText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    gap: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  offlineBannerText: { flex: 1, fontSize: 13, color: '#E65100', lineHeight: 18 },
  sectionCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 10,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  fieldContainer: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
  },
  photoGrid: { flexDirection: 'row', gap: 10, marginTop: 10 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 8, marginBottom: 20 },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 14,
    padding: 14,
    marginBottom: 30,
    gap: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  savedText: { flex: 1, fontSize: 13, color: '#1B5E20' },
});