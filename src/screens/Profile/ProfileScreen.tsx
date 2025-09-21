import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '@/components/AppTextInput';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { colors } from '@/theme/colors';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';

export const ProfileScreen: React.FC = () => {
  const { profile, updateDisplayName, signOutUser } = useAuth();
  const { partnerProfile, inviteCode, generateOrRefreshInvite } = useCouple();
  const [name, setName] = useState(profile?.displayName ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Let your partner know who you are.');
      return;
    }
    setSaving(true);
    try {
      await updateDisplayName(name.trim());
      Alert.alert('Profile updated', 'Your display name looks lovely!');
    } catch (error: any) {
      Alert.alert('Update failed', error.message ?? 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleRefreshInvite = async () => {
    try {
      const code = await generateOrRefreshInvite();
      Alert.alert('Invite refreshed', `Share this code with your partner: ${code}`);
    } catch (error: any) {
      Alert.alert('Could not refresh', error.message ?? 'Please try again later.');
    }
  };

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.title}>Your profile</Text>
        <AppTextInput label="Display name" value={name} onChangeText={setName} />
        <AppTextInput label="Email" value={profile?.email ?? ''} editable={false} />
        <AppButton label="Save changes" onPress={handleSave} loading={saving} />
      </Card>

      <Card>
        <Text style={styles.title}>Couple space</Text>
        <Text style={styles.body}>Partner: {partnerProfile?.displayName ?? 'Waiting to pair'}</Text>
        <Text style={styles.body}>Current invite code: {inviteCode ?? 'None active'}</Text>
        <AppButton label="Refresh invite code" onPress={handleRefreshInvite} variant="ghost" />
      </Card>

      <AppButton label="Sign out" onPress={handleSignOut} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  body: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 8,
  },
});
