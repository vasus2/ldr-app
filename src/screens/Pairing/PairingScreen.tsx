import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from '@/components/AppButton';
import { AppTextInput } from '@/components/AppTextInput';
import { Card } from '@/components/Card';
import { SectionHeader } from '@/components/SectionHeader';
import { colors } from '@/theme/colors';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';
import { OverflowMenu } from '@/components/OverflowMenu';

export const PairingScreen: React.FC = () => {
  const { profile, signOutUser } = useAuth();
  const { partnerProfile, inviteCode, loading, generateOrRefreshInvite, redeemInviteCode, isActiveCouple } = useCouple();
  const [codeInput, setCodeInput] = useState('');
  const [linkConfirmed, setLinkConfirmed] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const handleCopyInvite = async () => {
    if (!inviteCode) return;
    await Clipboard.setStringAsync(inviteCode);
    Alert.alert('Copied', 'Invite code copied to your clipboard.');
  };

  const handleSignOut = async () => {
    setMenuVisible(false);
    await signOutUser();
  };

  const handleGenerate = async () => {
    try {
      const code = await generateOrRefreshInvite();
      setLinkConfirmed(true);
      Alert.alert('Invite ready', `Share this code with your partner: ${code}`);
    } catch (error: any) {
      Alert.alert('Could not generate invite', error.message ?? 'Please try again.');
    }
  };

  const handleRedeem = async () => {
    try {
      await redeemInviteCode(codeInput);
      Alert.alert('Paired!', 'You are now connected with your partner. ✨');
      setCodeInput('');
    } catch (error: any) {
      Alert.alert('Invite not accepted', error.message ?? 'Double check the code and try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <OverflowMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        actions={[{ label: 'Sign out', onPress: handleSignOut }]}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <SectionHeader
            title={isActiveCouple ? 'You are paired' : 'Invite your partner'}
            subtitle={isActiveCouple
              ? `Connected with ${partnerProfile?.displayName ?? 'your partner'}`
              : 'Swap codes to create your private CoupleConnect space.'}
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            style={styles.menuButton}
            onPress={() => setMenuVisible(true)}
          >
            <Ionicons name="menu" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Your details</Text>
          <Text style={styles.bodyText}>Signed in as</Text>
          <Text style={styles.name}>{profile?.displayName}</Text>
          <Text style={styles.bodyTextMuted}>{profile?.email}</Text>
          {partnerProfile ? (
            <View style={styles.partnerCard}>
              <Text style={styles.partnerLabel}>Partner</Text>
              <Text style={styles.partnerName}>{partnerProfile.displayName}</Text>
            </View>
          ) : null}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Share your invite code</Text>
          <Text style={styles.bodyText}>Generate a private code for your partner.</Text>
          <AppButton
            label={inviteCode ? 'Refresh code' : 'Generate code'}
            onPress={handleGenerate}
            loading={loading}
          />
          {inviteCode ? (
            <View style={styles.codeBadge}>
              <Text style={styles.codeText}>{inviteCode}</Text>
              <Text style={styles.codeHint}>Share this code only with your partner.</Text>
              <AppButton
                label="Copy code"
                onPress={handleCopyInvite}
                variant="ghost"
              />
            </View>
          ) : null}
          {linkConfirmed && !isActiveCouple ? (
            <Text style={styles.pendingText}>Waiting for your partner to join…</Text>
          ) : null}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Have an invite code?</Text>
          <Text style={styles.bodyText}>Paste the code your partner shared with you.</Text>
          <AppTextInput
            placeholder="Enter code"
            autoCapitalize="characters"
            value={codeInput}
            onChangeText={(text) => setCodeInput(text.toUpperCase())}
          />
          <AppButton
            label="Connect with partner"
            onPress={handleRedeem}
            disabled={!codeInput}
            loading={loading}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  headerRow: {
    position: 'relative',
    paddingRight: 40,
  },
  menuButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: 8,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  bodyTextMuted: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  name: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  partnerCard: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.softBlue,
    borderRadius: 14,
  },
  partnerLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  partnerName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 4,
  },
  codeBadge: {
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  codeText: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 6,
    color: colors.textPrimary,
  },
  codeHint: {
    marginTop: 8,
    fontSize: 13,
    color: colors.textSecondary,
  },
  pendingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
