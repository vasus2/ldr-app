import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppTextInput } from '@/components/AppTextInput';
import { AppButton } from '@/components/AppButton';
import { colors } from '@/theme/colors';
import { AuthStackParamList } from '@/navigation/types';
import { useAuth } from '@/hooks/useAuth';

export const SignUpScreen: React.FC<NativeStackScreenProps<AuthStackParamList, 'SignUp'>> = ({ navigation }) => {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!name.trim()) {
      Alert.alert('Hi there!', 'Please enter your name so your partner can recognise you.');
      return;
    }
    if (!email || !password) {
      Alert.alert('Incomplete form', 'Email and password are required.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password too short', 'Use at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Passwords do not match', 'Check your password confirmation.');
      return;
    }

    setLoading(true);
    try {
      await signUp({ name, email, password });
    } catch (error: any) {
      Alert.alert('Could not sign up', error.message ?? 'Please try using a different email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Create your CoupleConnect account</Text>
        <Text style={styles.subtitle}>Just for the two of you — keep things light, connected, and fun.</Text>
      </View>
      <View style={styles.form}>
        <AppTextInput
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="How should we call you?"
        />
        <AppTextInput
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
        />
        <AppTextInput
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
        />
        <AppTextInput
          label="Confirm password"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Re-enter password"
        />
        <AppButton label="Sign Up" onPress={handleSignUp} loading={loading} />
        <AppButton
          label="I already have an account"
          onPress={() => navigation.navigate('Login')}
          variant="ghost"
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: colors.textSecondary,
  },
  form: {
    backgroundColor: colors.surface,
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
});
