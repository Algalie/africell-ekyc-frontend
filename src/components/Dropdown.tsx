import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../colors/colors';

interface DropdownProps {
  items: string[];
  selectedValue: string;
  onSelect: (value: string) => void;
  placeholder: string;
  showDropdown: boolean;
  setShowDropdown: (show: boolean) => void;
  onCloseOthers?: () => void;
}

export default function Dropdown({
  items,
  selectedValue,
  onSelect,
  placeholder,
  showDropdown,
  setShowDropdown,
  onCloseOthers,
}: DropdownProps) {
  return (
    <View>
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => {
          if (onCloseOthers) onCloseOthers();
          setShowDropdown(!showDropdown);
        }}
      >
        <Text style={[styles.text, !selectedValue && styles.placeholder]}>
          {selectedValue || placeholder}
        </Text>
        <Ionicons
          name={showDropdown ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={Colors.textMuted}
        />
      </TouchableOpacity>

      {showDropdown && (
        <View style={styles.list}>
          <ScrollView style={styles.scroll} nestedScrollEnabled={true}>
            {items.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.item, selectedValue === item && styles.itemSelected]}
                onPress={() => {
                  onSelect(item);
                  setShowDropdown(false);
                }}
              >
                <Text style={[styles.itemText, selectedValue === item && styles.itemTextSelected]}>
                  {item}
                </Text>
                {selectedValue === item && (
                  <Ionicons name="checkmark" size={18} color={Colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dropdown: {
    backgroundColor: Colors.inputBg,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  text: { fontSize: 15, color: Colors.text, flex: 1 },
  placeholder: { color: Colors.textMuted },
  list: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
    maxHeight: 200,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  scroll: { maxHeight: 200 },
  item: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemSelected: { backgroundColor: Colors.primaryLight },
  itemText: { fontSize: 15, color: Colors.text },
  itemTextSelected: { color: Colors.primary, fontWeight: '600' },
});