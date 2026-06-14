import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../colors/colors';
import { MONTHS } from '../constants/data';
import { getDaysInMonth, getYears, formatDate } from '../utils/helpers';

interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (date: string) => void;
}

export default function DatePickerModal({ visible, onClose, onSelect }: DatePickerModalProps) {
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const years = getYears();

  const handleConfirm = () => {
    if (selectedDay && selectedMonth && selectedYear) {
      const date = formatDate(selectedDay, selectedMonth, selectedYear);
      onSelect(date);
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Date of Birth</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.column}>
              <Text style={styles.label}>Day</Text>
              <ScrollView style={styles.scroll}>
                {selectedMonth && selectedYear ? (
                  getDaysInMonth(selectedMonth, selectedYear).map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[styles.item, selectedDay === day && styles.itemSelected]}
                      onPress={() => setSelectedDay(day)}
                    >
                      <Text style={[styles.itemText, selectedDay === day && styles.itemTextSelected]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.placeholder}>Select month & year</Text>
                )}
              </ScrollView>
            </View>

            <View style={styles.column}>
              <Text style={styles.label}>Month</Text>
              <ScrollView style={styles.scroll}>
                {MONTHS.map((month) => (
                  <TouchableOpacity
                    key={month}
                    style={[styles.item, selectedMonth === month && styles.itemSelected]}
                    onPress={() => { setSelectedMonth(month); setSelectedDay(''); }}
                  >
                    <Text style={[styles.itemText, selectedMonth === month && styles.itemTextSelected]}>
                      {month.substring(0, 3)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.column}>
              <Text style={styles.label}>Year</Text>
              <ScrollView style={styles.scroll}>
                {years.map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[styles.item, selectedYear === year && styles.itemSelected]}
                    onPress={() => { setSelectedYear(year); setSelectedDay(''); }}
                  >
                    <Text style={[styles.itemText, selectedYear === year && styles.itemTextSelected]}>
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
              <Text style={styles.confirmText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  content: { flexDirection: 'row', gap: 10, height: 250 },
  column: { flex: 1 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.primary, marginBottom: 8, textAlign: 'center' },
  scroll: { flex: 1, backgroundColor: Colors.inputBg, borderRadius: 10 },
  item: { paddingVertical: 12, paddingHorizontal: 10, alignItems: 'center' },
  itemSelected: { backgroundColor: Colors.primary, borderRadius: 8 },
  itemText: { fontSize: 15, color: Colors.text },
  itemTextSelected: { color: Colors.white, fontWeight: 'bold' },
  placeholder: { textAlign: 'center', color: Colors.textMuted, marginTop: 20, fontSize: 12 },
  footer: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelText: { color: Colors.textLight, fontSize: 16, fontWeight: '600' },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  confirmText: { color: Colors.white, fontSize: 16, fontWeight: 'bold' },
});