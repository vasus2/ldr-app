import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { colors } from '@/theme/colors';
import { GamesStackParamList } from '@/navigation/types';
import { useCouple } from '@/hooks/useCouple';

export const GamesHomeScreen: React.FC<NativeStackScreenProps<GamesStackParamList, 'GamesHome'>> = ({ navigation }) => {
  const { isActiveCouple } = useCouple();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Light-hearted games</Text>
      <Text style={styles.subtitle}>Play together anytime. Start a round and invite your partner to join in.</Text>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>This or That</Text>
        <Text style={styles.cardDescription}>Pick between two prompts and reveal where you match (or differ!).</Text>
        <AppButton
          label="Start a round"
          onPress={() => navigation.navigate('ThisOrThat')}
          disabled={!isActiveCouple}
        />
        {!isActiveCouple ? (
          <Text style={styles.disabledHint}>Pair with your partner to unlock the games.</Text>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Couple Quiz</Text>
        <Text style={styles.cardDescription}>Answer playful questions about yourselves and see each other’s answers once both submit.</Text>
        <AppButton
          label="Play"
          onPress={() => navigation.navigate('QuizGame')}
          disabled={!isActiveCouple}
        />
        {!isActiveCouple ? (
          <Text style={styles.disabledHint}>Pair with your partner to unlock the games.</Text>
        ) : null}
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    color: colors.textSecondary,
  },
  card: {
    marginTop: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardDescription: {
    marginTop: 8,
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  disabledHint: {
    marginTop: 8,
    fontSize: 13,
    color: colors.textSecondary,
  },
});
