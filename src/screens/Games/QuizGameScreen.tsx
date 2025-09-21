import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { AppTextInput } from '@/components/AppTextInput';
import { Card } from '@/components/Card';
import { colors } from '@/theme/colors';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';
import { quizQuestions } from '@/data/quizQuestions';
import { subscribeToQuizRound, startQuizRound, submitQuizAnswer } from '@/services/games';
import { QuizRound } from '@/types/models';

const randomQuestion = () => quizQuestions[Math.floor(Math.random() * quizQuestions.length)];

export const QuizGameScreen: React.FC = () => {
  const { profile } = useAuth();
  const { couple, partnerProfile, isActiveCouple } = useCouple();
  const [round, setRound] = useState<QuizRound | null>(null);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!couple?.id) return;
    const unsubscribe = subscribeToQuizRound(couple.id, setRound);
    return () => unsubscribe();
  }, [couple?.id]);

  const myAnswer = useMemo(() => round?.answers?.[profile?.uid ?? ''], [round?.answers, profile?.uid]);
  const partnerAnswer = useMemo(() => (partnerProfile && round?.answers ? round.answers[partnerProfile.uid] : undefined), [round?.answers, partnerProfile]);

  useEffect(() => {
    if (myAnswer) {
      setAnswer(myAnswer.text);
    } else {
      setAnswer('');
    }
  }, [myAnswer]);

  const handleStart = async () => {
    if (!couple?.id) return;
    setStarting(true);
    try {
      await startQuizRound(couple.id, randomQuestion());
    } catch (error: any) {
      Alert.alert('Could not start', error.message ?? 'Try again');
    } finally {
      setStarting(false);
    }
  };

  const handleSubmit = async () => {
    if (!couple?.id || !profile?.uid) return;
    if (!answer.trim()) {
      Alert.alert('Share your answer', 'Tell your partner a little more about you!');
      return;
    }
    setSubmitting(true);
    try {
      await submitQuizAnswer(couple.id, profile.uid, answer.trim());
    } catch (error: any) {
      Alert.alert('Could not send answer', error.message ?? 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isActiveCouple) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Games unlock once you pair</Text>
        <Text style={styles.emptySubtitle}>Ask your partner to join with an invite code to start playing.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.title}>Couple Quiz</Text>
        <Text style={styles.subtitle}>Answer a playful question and compare notes once you both respond.</Text>
        <AppButton label={round ? 'New question' : 'Start a question'} onPress={handleStart} loading={starting} />

        {round?.prompt ? (
          <View style={styles.questionBlock}>
            <Text style={styles.question}>{round.prompt.question}</Text>
            <AppTextInput
              multiline
              placeholder="Your answer"
              value={answer}
              onChangeText={setAnswer}
              numberOfLines={3}
            />
            <AppButton label={myAnswer ? 'Update my answer' : 'Submit my answer'} onPress={handleSubmit} loading={submitting} />

            <View style={styles.answersPanel}>
              <Text style={styles.answersTitle}>Answers</Text>
              <Text style={styles.answerRow}>You: {myAnswer ? myAnswer.text : 'Waiting…'}</Text>
              <Text style={styles.answerRow}>
                {partnerProfile?.displayName ?? 'Partner'}: {partnerAnswer ? partnerAnswer.text : 'Waiting…'}
              </Text>
              {myAnswer && partnerAnswer ? (
                <Text style={styles.reveal}>Take turns reading them aloud! 💡</Text>
              ) : null}
            </View>
          </View>
        ) : (
          <Text style={styles.hint}>Tap “Start a question” to draw from the playful prompt deck.</Text>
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
  questionBlock: {
    marginTop: 16,
  },
  question: {
    fontSize: 19,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  answersPanel: {
    marginTop: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  answersTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  answerRow: {
    marginTop: 6,
    fontSize: 15,
    color: colors.textPrimary,
  },
  reveal: {
    marginTop: 10,
    fontSize: 15,
    color: colors.primaryDark,
    fontWeight: '600',
  },
  hint: {
    marginTop: 16,
    fontSize: 15,
    color: colors.textSecondary,
  },
});
