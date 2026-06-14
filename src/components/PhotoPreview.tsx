import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../colors/colors';

interface PhotoPreviewProps {
  uri: string | null;
  width?: number;
  height?: number;
  onPress: () => void;
  label?: string;
  buttonText?: string;
}

export default function PhotoPreview({
  uri,
  width = 120,
  height = 160,
  onPress,
  label,
  buttonText = 'Capture Photo',
}: PhotoPreviewProps) {
  if (uri) {
    return (
      <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View style={styles.preview}>
          <Image source={{ uri }} style={[styles.image, { width, height }]} />
          <TouchableOpacity style={styles.changeButton} onPress={onPress}>
            <Text style={styles.changeText}>Change Photo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity style={styles.captureButton} onPress={onPress}>
        <Ionicons name="camera-outline" size={24} color={Colors.primary} />
        <Text style={styles.captureText}>{buttonText}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textLight, marginBottom: 8 },
  preview: { alignItems: 'center', gap: 10 },
  image: { borderRadius: 10, borderWidth: 2, borderColor: Colors.primary },
  changeButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  changeText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
  captureButton: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  captureText: { color: Colors.primary, fontSize: 15, fontWeight: '600' },
});