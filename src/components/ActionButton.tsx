import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../colors/colors';

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  icon?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  style?: ViewStyle;
}

export default function ActionButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  loadingText,
  style,
}: ActionButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === 'outline' ? styles.outline : styles.primary,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <Text style={variant === 'outline' ? styles.outlineText : styles.primaryText}>
          {loadingText || 'LOADING...'}
        </Text>
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon as any}
              size={20}
              color={variant === 'outline' ? Colors.primary : Colors.white}
            />
          )}
          <Text style={variant === 'outline' ? styles.outlineText : styles.primaryText}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
  },
  primary: {
    backgroundColor: Colors.primary,
  },
  outline: {
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  disabled: { opacity: 0.7 },
  primaryText: { color: Colors.white, fontSize: 16, fontWeight: 'bold' },
  outlineText: { color: Colors.primary, fontSize: 16, fontWeight: 'bold' },
});