import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { colors } from '@/theme/colors';

type Props = ViewProps & {
  children: ReactNode;
};

export const Card: React.FC<Props> = ({ children, style, ...rest }) => (
  <View style={[styles.card, style]} {...rest}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 3,
    marginVertical: 10,
  },
});
