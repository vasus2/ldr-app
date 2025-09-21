import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';

export type MoodValue = 'great' | 'good' | 'ok' | 'meh' | 'low';

const moodConfig: Record<MoodValue, { label: string; emoji: string; color: string }> = {
  great: { label: 'Amazing', emoji: '🥰', color: '#FFD3B6' },
  good: { label: 'Good', emoji: '😊', color: '#FFECB3' },
  ok: { label: 'Okay', emoji: '🙂', color: '#FFE0B2' },
  meh: { label: 'Meh', emoji: '😐', color: '#D7CCC8' },
  low: { label: 'Low', emoji: '😔', color: '#CFD8DC' },
};

type Props = {
  value?: MoodValue;
  onChange: (value: MoodValue) => void;
};

export const MoodSelector: React.FC<Props> = ({ value, onChange }) => (
  <View style={styles.row}>
    {Object.entries(moodConfig).map(([key, mood]) => (
      <Pressable
        key={key}
        onPress={() => onChange(key as MoodValue)}
        style={[styles.pill, { backgroundColor: mood.color }, value === key ? styles.pillActive : undefined]}
      >
        <Text style={styles.emoji}>{mood.emoji}</Text>
        <Text style={styles.label}>{mood.label}</Text>
      </Pressable>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginVertical: 12,
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  pillActive: {
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  emoji: {
    fontSize: 18,
    marginRight: 6,
  },
  label: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
});
