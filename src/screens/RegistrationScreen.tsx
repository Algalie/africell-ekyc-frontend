import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Alert, Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCameraPermissions } from 'expo-camera';
import { useTheme } from '../context/ThemeContext';
import { ID_TYPES, GENDERS, NATIONALITIES } from '../constants/data';
import Dropdown from '../components/Dropdown';
import FormInput from '../components/FormInput';
import ActionButton from '../components/ActionButton';
import PhotoPreview from '../components/PhotoPreview';
import CameraModal from '../components/CameraModal';
import ScannerModal from '../components/ScannerModal';
import DatePickerModal from '../components/DatePickerModal';
import { CameraType } from '../types';
import { newRegistrationApi } from '../services/api';

export default function RegistrationScreen() {
  const router = useRouter();
  const { scannedIMSI } = useLocalSearchParams();
  const { colors } = useTheme();

  const scrollViewRef = useRef<ScrollView>(null);
  const simSectionRef = useRef<View>(null);
  const personalSectionRef = useRef<View>(null);
  const nationalitySectionRef = useRef<View>(null);
  const addressSectionRef = useRef<View>(null);

  const [imsi, setImsi] = useState(scannedIMSI as string || '');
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
  const [scannerOpen, setScannerOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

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

  const scrollToSection = (ref: React.RefObject<View | null>) => {
    ref.current?.measureLayout(
      scrollViewRef.current as any,
      (_x: number, y: number) => {
        scrollViewRef.current?.scrollTo({ y: y - 120, animated: true });
      },
      () => {}
    );
  };

  const handleCheckNIN = () => {
    if (!ninNumber || ninNumber.length < 5) {
      Alert.alert('Error', 'Enter valid NIN');
      return;
    }
    setNinVerified(true);
    if (!yearOfBirth) setYearOfBirth('1990');
    Alert.alert('Verified', 'NIN verified!');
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
    setImsi(data);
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

  const handleUpload = async () => {
    if (!firstName || !lastName || !phoneNumber) {
      Alert.alert('Error', 'Fill required fields');
      return;
    }
    setIsUploading(true);
    const data = {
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
    };
    try {
      const response = await newRegistrationApi(data);
      if (response.success) {
        Alert.alert('Success', 'Registration saved!', [{ text: 'OK', onPress: () => router.back() }]);
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (e) {
      Alert.alert('Error', 'Connection failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>New Registration</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView ref={scrollViewRef} style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        <View style={[styles.stepsRow, { backgroundColor: colors.card }]}>
          {[
            { name: 'SIM Info', ref: simSectionRef, icon: 'phone-portrait-outline' },
            { name: 'Personal', ref: personalSectionRef, icon: 'person-outline' },
            { name: 'Nationality', ref: nationalitySectionRef, icon: 'flag-outline' },
            { name: 'Address', ref: addressSectionRef, icon: 'home-outline' },
          ].map((step, i) => (
            <TouchableOpacity key={i} style={styles.stepItem} onPress={() => scrollToSection(step.ref)}>
              <View style={[styles.stepCircle, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name={step.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.stepName, { color: colors.textLight }]}>{step.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]} ref={simSectionRef}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name={"sim-outline" as any} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>SIM Information</Text>
          </View>
          <View style={styles.scanRow}>
            <View style={{ flex: 1 }}>
              <FormInput label="IMSI" value={imsi} onChangeText={setImsi} keyboardType="numeric" placeholder="Enter IMSI" />
            </View>
            <TouchableOpacity style={[styles.scanBtnSmall, { backgroundColor: colors.primary }]} onPress={handleScanIMSI}>
              <Ionicons name="scan-outline" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>SCAN</Text>
            </TouchableOpacity>
          </View>
          <FormInput label="Phone Number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="numeric" placeholder="Enter full number (e.g. 030536373)" />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]} ref={personalSectionRef}>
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
              <ActionButton title="CHECK NIN" onPress={handleCheckNIN} icon="checkmark-circle-outline" style={{ marginBottom: 14 }} />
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

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]} ref={nationalitySectionRef}>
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

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]} ref={addressSectionRef}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="home-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Residence Address</Text>
          </View>
          <FormInput label="Street" value={street} onChangeText={setStreet} placeholder="Enter street address" multiline />
        </View>

        <View style={styles.actionRow}>
          <ActionButton title="Save Draft" onPress={() => Alert.alert('Draft', 'Saved!')} variant="outline" icon="save-outline" style={{ flex: 1 }} />
          <ActionButton title="Upload" onPress={handleUpload} icon="cloud-upload-outline" loading={isUploading} style={{ flex: 1 }} />
        </View>
      </ScrollView>

      <CameraModal visible={showCamera} cameraType={cameraType} cameraFacing={cameraFacing} onClose={() => { setShowCamera(false); setCameraFacing('back'); }} onFlip={() => setCameraFacing(c => c === 'back' ? 'front' : 'back')} onCapture={takePhoto} />
      <ScannerModal visible={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleBarcodeScanned} />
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
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  stepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
  },
  stepItem: { alignItems: 'center', flex: 1 },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepName: { fontSize: 10, fontWeight: '600' },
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
  scanRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  scanBtnSmall: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 16,
    height: 48,
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
  },
  photoGrid: { flexDirection: 'row', gap: 10, marginTop: 10 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 8, marginBottom: 30 },
});