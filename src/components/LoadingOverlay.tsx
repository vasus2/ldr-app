import React from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';

type Props = {
  visible: boolean;
};

export const LoadingOverlay: React.FC<Props> = ({ visible }) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.indicatorWrapper}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorWrapper: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
  },
});
