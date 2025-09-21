import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Checkbox from 'expo-checkbox';
import { AppTextInput } from '@/components/AppTextInput';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { colors } from '@/theme/colors';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';
import { addBucketListItem, removeBucketListItem, subscribeToBucketList, toggleBucketListItem } from '@/services/bucketList';
import { BucketListItem } from '@/types/models';

export const BucketListScreen: React.FC = () => {
  const { profile } = useAuth();
  const { couple, isActiveCouple } = useCouple();
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!couple?.id) {
      setItems([]);
      return;
    }
    const unsubscribe = subscribeToBucketList(couple.id, setItems);
    return () => unsubscribe();
  }, [couple?.id]);

  const handleAdd = async () => {
    if (!couple?.id || !profile?.uid) return;
    if (!title.trim()) {
      Alert.alert('Add a title', 'Try something exciting you both want to do!');
      return;
    }
    setLoading(true);
    try {
      await addBucketListItem(couple.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        createdBy: profile.uid,
      });
      setTitle('');
      setDescription('');
    } catch (error: any) {
      Alert.alert('Could not add item', error.message ?? 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (item: BucketListItem, nextState: boolean) => {
    if (!couple?.id) return;
    try {
      await toggleBucketListItem(couple.id, item.id, nextState);
    } catch (error: any) {
      Alert.alert('Update failed', error.message ?? 'Please try again.');
    }
  };

  const handleRemove = async (item: BucketListItem) => {
    if (!couple?.id) return;
    try {
      await removeBucketListItem(couple.id, item.id);
    } catch (error: any) {
      Alert.alert('Could not delete', error.message ?? 'Please try again.');
    }
  };

  if (!isActiveCouple) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Create your space together</Text>
        <Text style={styles.emptySubtitle}>Pair up to start building your shared bucket list.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.title}>Add to your bucket list</Text>
        <AppTextInput
          label="Title"
          placeholder="Plan a picnic, visit Kyoto, bake croissants…"
          value={title}
          onChangeText={setTitle}
        />
        <AppTextInput
          label="Description (optional)"
          placeholder="Add a note or detail"
          value={description}
          onChangeText={setDescription}
        />
        <AppButton label="Add item" onPress={handleAdd} loading={loading} />
      </Card>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <Text style={styles.emptyList}>No items yet — start dreaming together!</Text>
        )}
        renderItem={({ item }) => (
          <View style={[styles.listItem, item.completed && styles.listItemCompleted]}>
            <Checkbox
              value={item.completed}
              onValueChange={(value) => handleToggle(item, value)}
              color={item.completed ? colors.primary : undefined}
            />
            <View style={styles.itemTextWrapper}>
              <Text style={[styles.itemTitle, item.completed && styles.itemTitleCompleted]}>{item.title}</Text>
              {item.description ? (
                <Text style={styles.itemDescription}>{item.description}</Text>
              ) : null}
            </View>
            <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeButton}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  listContent: {
    padding: 20,
  },
  emptyList: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 15,
    marginTop: 24,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 2,
  },
  listItemCompleted: {
    opacity: 0.7,
  },
  itemTextWrapper: {
    flex: 1,
    marginLeft: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemTitleCompleted: {
    textDecorationLine: 'line-through',
  },
  itemDescription: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textSecondary,
  },
  removeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  removeText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});
