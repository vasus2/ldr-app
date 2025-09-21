import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { AppButton } from './AppButton';

type Props = {
  title: string;
  description?: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export const EmptyState: React.FC<Props> = ({ title, description, actionLabel, onActionPress }) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    {description ? <Text style={styles.description}>{description}</Text> : null}
    {actionLabel && onActionPress ? (
      <AppButton label={actionLabel} onPress={onActionPress} variant="ghost" />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  description: {
    marginTop: 6,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 240,
  },
});
