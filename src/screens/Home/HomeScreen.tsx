import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';
import { colors } from '@/theme/colors';
import { Card } from '@/components/Card';
import { SectionHeader } from '@/components/SectionHeader';
import { AppTextInput } from '@/components/AppTextInput';
import { AppButton } from '@/components/AppButton';
import { MoodSelector, MoodValue } from '@/components/MoodSelector';
import { OverflowMenu } from '@/components/OverflowMenu';
import { getTodayKey, formatDisplayDate } from '@/utils/date';
import { pickPromptForDate } from '@/data/checkInPrompts';
import { subscribeToCheckIn, submitCheckInResponse, fetchRecentCheckIns } from '@/services/checkIns';
import { CheckInEntry } from '@/types/models';

export const HomeScreen: React.FC = () => {
  const { profile, signOutUser } = useAuth();
  const { couple, isActiveCouple, partnerProfile } = useCouple();
  const navigation = useNavigation();
  const [todayEntry, setTodayEntry] = useState<CheckInEntry | null>(null);
  const [history, setHistory] = useState<CheckInEntry[]>([]);
  const [answer, setAnswer] = useState('');
  const [mood, setMood] = useState<MoodValue | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const todayKey = useMemo(() => getTodayKey(), []);
  const question = useMemo(() => pickPromptForDate(todayKey), [todayKey]);

  const myResponse = todayEntry?.responses?.[profile?.uid ?? ''];
  const partnerResponse = partnerProfile && todayEntry?.responses?.[partnerProfile.uid];

  useEffect(() => {
    if (!couple?.id) {
      setTodayEntry(null);
      setHistory([]);
      return;
    }

    const unsubscribe = subscribeToCheckIn(couple.id, todayKey, (entry) => {
      setTodayEntry(entry);
    });

    fetchRecentCheckIns(couple.id).then(setHistory).catch(console.error);

    return () => unsubscribe();
  }, [couple?.id, todayKey]);

  useEffect(() => {
    if (myResponse) {
      setAnswer(myResponse.answer);
      setMood(myResponse.mood as MoodValue | undefined);
    }
  }, [myResponse]);

  const handleSubmit = async () => {
    if (!couple?.id || !profile?.uid) return;
    if (!answer.trim()) {
      Alert.alert('Almost there', 'Share a quick note before you submit.');
      return;
    }
    setSubmitting(true);
    try {
      await submitCheckInResponse(couple.id, todayKey, profile.uid, { text: answer.trim(), mood });
    } catch (error: any) {
      Alert.alert('Could not save', error.message ?? 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenProfile = () => {
    setMenuVisible(false);
    navigation.navigate('Profile' as never);
  };

  const handleSignOut = async () => {
    setMenuVisible(false);
    await signOutUser();
  };

  if (!profile) {
    return null;
  }

  if (!couple || !couple.id) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Let’s invite your partner first</Text>
        <Text style={styles.emptySubtitle}>Head over to the pairing tab to share an invite code.</Text>
      </View>
    );
  }

  if (!isActiveCouple) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Waiting for your partner to join</Text>
        <Text style={styles.emptySubtitle}>Once both of you are connected, your daily check-ins will appear here.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <OverflowMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        actions={[
          { label: 'Profile', onPress: handleOpenProfile },
          { label: 'Sign out', onPress: handleSignOut },
        ]}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <SectionHeader
            title={`Hi ${profile.displayName?.split(' ')[0] ?? 'there'} 👋`}
            subtitle={myResponse
              ? "Today's check-in is complete. Peek at what your partner shared!"
              : 'Take a moment to share how you are feeling today.'}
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
          <Text style={styles.questionLabel}>Today’s prompt</Text>
          <Text style={styles.question}>{question}</Text>
          <MoodSelector value={mood} onChange={setMood} />
          <AppTextInput
            multiline
            style={styles.answerInput}
            placeholder="Your quick check-in message"
            value={answer}
            onChangeText={setAnswer}
            numberOfLines={4}
          />
          <AppButton
            label={myResponse ? 'Update my answer' : 'Submit my check-in'}
            onPress={handleSubmit}
            loading={submitting}
          />
        </Card>

        {(myResponse || partnerResponse) && (
          <Card>
            <Text style={styles.sectionTitle}>Today’s reflections</Text>
            {myResponse ? (
              <View style={styles.responseRow}>
                <Text style={styles.responseLabel}>You</Text>
                <Text style={styles.responseText}>{myResponse.answer}</Text>
              </View>
            ) : null}
            {partnerResponse ? (
              <View style={styles.responseRow}>
                <Text style={styles.responseLabel}>{partnerProfile?.displayName ?? 'Partner'}</Text>
                <Text style={styles.responseText}>{partnerResponse.answer}</Text>
              </View>
            ) : (
              <Text style={styles.pendingPartner}>Waiting for your partner’s answer…</Text>
            )}
          </Card>
        )}

        {history.length > 0 ? (
          <Card>
            <Text style={styles.sectionTitle}>Recent check-ins</Text>
            {history.filter((item) => item.dateKey !== todayKey).slice(0, 5).map((item) => (
              <View key={item.dateKey} style={styles.historyItem}>
                <Text style={styles.historyDate}>{formatDisplayDate(item.dateKey)}</Text>
                <Text style={styles.historyQuestion}>{item.question}</Text>
              </View>
            ))}
          </Card>
        ) : null}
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
    paddingBottom: 80,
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: colors.background,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 12,
    fontSize: 15,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  questionLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  question: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  answerInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  responseRow: {
    marginBottom: 12,
  },
  responseLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  responseText: {
    marginTop: 4,
    fontSize: 16,
    color: colors.textPrimary,
  },
  pendingPartner: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  historyItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyDate: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  historyQuestion: {
    marginTop: 4,
    fontSize: 15,
    color: colors.textPrimary,
  },
});
