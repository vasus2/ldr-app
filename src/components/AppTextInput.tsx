import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '@/theme/colors';

type Props = TextInputProps & {
  label?: string;
  helperText?: string;
  error?: string;
};

export const AppTextInput: React.FC<Props> = ({ label, helperText, error, style, ...rest }) => {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, style, error ? styles.inputError : undefined]}
        placeholderTextColor={colors.muted}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: '#FF6B6B',
  },
  helper: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textSecondary,
  },
  error: {
    marginTop: 4,
    fontSize: 13,
    color: '#FF6B6B',
  },
});
