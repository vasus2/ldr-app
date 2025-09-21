import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { colors } from '@/theme/colors';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';
import { getRandomThisOrThatPrompt } from '@/data/thisOrThat';
import { subscribeToThisOrThat, startThisOrThatRound, submitThisOrThatChoice } from '@/services/games';
import { ThisOrThatRound } from '@/types/models';

export const ThisOrThatScreen: React.FC = () => {
  const { profile } = useAuth();
  const { couple, partnerProfile, isActiveCouple } = useCouple();
  const [currentRound, setCurrentRound] = useState<ThisOrThatRound | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!couple?.id) return;
    const unsubscribe = subscribeToThisOrThat(couple.id, setCurrentRound);
    return () => unsubscribe();
  }, [couple?.id]);

  const myChoice = useMemo(() => currentRound?.responses?.[profile?.uid ?? ''], [currentRound?.responses, profile?.uid]);
  const partnerChoice = useMemo(() => currentRound && partnerProfile ? currentRound.responses?.[partnerProfile.uid] : undefined, [currentRound, partnerProfile]);

  const choiceLabel = useMemo(() => {
    if (!currentRound) return () => '';
    return (choice: 'optionA' | 'optionB') => (choice === 'optionA' ? currentRound.prompt.optionA : currentRound.prompt.optionB);
  }, [currentRound]);

  const handleStartRound = async () => {
    if (!couple?.id) return;
    setLoading(true);
    try {
      const prompt = getRandomThisOrThatPrompt();
      await startThisOrThatRound(couple.id, prompt);
    } catch (error: any) {
      Alert.alert('Could not start', error.message ?? 'Try again');
    } finally {
      setLoading(false);
    }
  };

  const handleChoice = async (choice: 'optionA' | 'optionB') => {
    if (!couple?.id || !profile?.uid) return;
    try {
      await submitThisOrThatChoice(couple.id, profile.uid, choice);
    } catch (error: any) {
      Alert.alert('Could not submit', error.message ?? 'Please try again.');
    }
  };

  if (!isActiveCouple) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Pair up to start playing</Text>
        <Text style={styles.emptySubtitle}>Once your partner joins, you can start playful rounds anytime.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.title}>This or That</Text>
        <Text style={styles.subtitle}>Pick your favourite. Once you both choose, you’ll see how well you matched!</Text>
        <AppButton label={currentRound ? 'New prompt' : 'Start game'} onPress={handleStartRound} loading={loading} />

        {currentRound ? (
          <View style={styles.promptWrapper}>
            <Text style={styles.prompt}>{currentRound.prompt.optionA} or {currentRound.prompt.optionB}?</Text>
            <View style={styles.optionsRow}>
              <AppButton
                label={currentRound.prompt.optionA}
                onPress={() => handleChoice('optionA')}
                variant={myChoice === 'optionA' ? 'primary' : 'ghost'}
              />
              <AppButton
                label={currentRound.prompt.optionB}
                onPress={() => handleChoice('optionB')}
                variant={myChoice === 'optionB' ? 'primary' : 'ghost'}
              />
            </View>

            <View style={styles.results}>
              <Text style={styles.resultsTitle}>Results</Text>
              <Text style={styles.resultLine}>You: {myChoice ? choiceLabel(myChoice) : 'Waiting…'}</Text>
              <Text style={styles.resultLine}>
                {partnerProfile?.displayName ?? 'Partner'}: {partnerChoice ? choiceLabel(partnerChoice) : 'Waiting…'}
              </Text>
              {myChoice && partnerChoice ? (
                myChoice === partnerChoice ? (
                  <Text style={styles.matchMessage}>Perfect match! 💞</Text>
                ) : (
                  <Text style={styles.matchMessage}>Different vibes today — fun discovery! 😄</Text>
                )
              ) : null}
            </View>
          </View>
        ) : (
          <Text style={styles.hint}>Tap “Start game” to pull a random prompt.</Text>
        )}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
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
    color: colors.textSecondary,
    textAlign: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    color: colors.textSecondary,
  },
  promptWrapper: {
    marginTop: 16,
  },
  prompt: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  optionsRow: {
    marginTop: 12,
  },
  results: {
    marginTop: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  resultLine: {
    marginTop: 6,
    fontSize: 15,
    color: colors.textPrimary,
  },
  matchMessage: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  hint: {
    marginTop: 16,
    fontSize: 15,
    color: colors.textSecondary,
  },
});
