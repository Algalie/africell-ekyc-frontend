import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView } from 'expo-camera';
import { Colors } from '../colors/colors';
import { CameraType, CameraFacing } from '../types';

interface CameraModalProps {
  visible: boolean;
  cameraType: CameraType;
  cameraFacing: CameraFacing;
  onClose: () => void;
  onFlip: () => void;
  onCapture: (ref: any) => void;
}

export default function CameraModal({
  visible,
  cameraType,
  cameraFacing,
  onClose,
  onFlip,
  onCapture,
}: CameraModalProps) {
  const getGuideText = () => {
    return cameraType === 'personal' ? 'Position face in frame' : 'Position ID card in frame';
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <CameraView
          style={styles.camera}
          facing={cameraFacing}
          ref={(ref) => {
            if (ref) (global as any).cameraRef = ref;
          }}
        >
          <View style={styles.overlay}>
            <View style={styles.topRow}>
              <TouchableOpacity style={styles.iconButton} onPress={onClose}>
                <Ionicons name="close" size={28} color={Colors.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton} onPress={onFlip}>
                <Ionicons name="camera-reverse-outline" size={28} color={Colors.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.frame}>
              <Text style={styles.guideText}>{getGuideText()}</Text>
            </View>

            <TouchableOpacity
              style={styles.captureButton}
              onPress={() => onCapture((global as any).cameraRef)}
            >
              <View style={styles.captureInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.black },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.blackOverlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.borderOverlay,
    marginHorizontal: 30,
    marginVertical: 40,
    borderRadius: 15,
  },
  guideText: {
    color: Colors.white,
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: Colors.blackOverlay6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  captureButton: {
    alignSelf: 'center',
    width: 75,
    height: 75,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: Colors.whiteOverlay8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.white,
  },
});