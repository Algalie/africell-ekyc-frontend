import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView } from 'expo-camera';
import { Colors } from '../colors/colors';
import { BARCODE_TYPES } from '../constants/data';

interface ScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (data: { data: string }) => void;
}

export default function ScannerModal({ visible, onClose, onScan }: ScannerModalProps) {
  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={visible ? onScan : undefined}
          barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
        >
          <View style={styles.overlay}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={30} color={Colors.white} />
            </TouchableOpacity>
            <View style={styles.frame}>
              <Text style={styles.text}>Point camera at barcode</Text>
            </View>
          </View>
        </CameraView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.black },
  camera: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'transparent', padding: 20 },
  closeButton: {
    alignSelf: 'flex-end',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.blackOverlay,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 50 : 30,
  },
  frame: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.borderOverlay,
    margin: 50,
    borderRadius: 15,
  },
  text: {
    color: Colors.white,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: Colors.blackOverlay6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
});