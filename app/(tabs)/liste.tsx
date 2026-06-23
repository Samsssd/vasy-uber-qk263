import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useUser } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper } from '@/components/ScreenWrapper';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { Text } from '@/components/Text';
import { useShoppingListStore } from '@/store/useShoppingListStore';
import type { ShoppingListItem } from '@/lib/supabase/tables';

export default function ListeScreen() {
  const { user } = useUser();

  const items = useShoppingListStore((s) => s.items);
  const loading = useShoppingListStore((s) => s.loading);
  const error = useShoppingListStore((s) => s.error);
  const fetchItems = useShoppingListStore((s) => s.fetchItems);
  const addItem = useShoppingListStore((s) => s.addItem);
  const toggleItem = useShoppingListStore((s) => s.toggleItem);
  const deleteItem = useShoppingListStore((s) => s.deleteItem);

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [adding, setAdding] = useState(false);

  // Load the user's list whenever the screen focuses.
  useFocusEffect(
    useCallback(() => {
      if (user?.id) fetchItems(user.id);
    }, [user?.id, fetchItems]),
  );

  // Sort: unchecked first (newest first), then checked (newest first).
  const sortedItems = useMemo(() => {
    const unchecked = items.filter((i) => !i.is_checked);
    const checked = items.filter((i) => i.is_checked);
    return [...unchecked, ...checked];
  }, [items]);

  const checkedCount = items.filter((i) => i.is_checked).length;
  const total = items.length;
  const progress = total > 0 ? checkedCount / total : 0;

  const onAdd = async () => {
    if (!user?.id || !name.trim()) return;
    setAdding(true);
    await addItem(user.id, name, quantity);
    setAdding(false);
    setName('');
    setQuantity('');
    Keyboard.dismiss();
  };

  const renderItem = ({ item }: { item: ShoppingListItem }) => (
    <View
      className={`mb-2.5 flex-row items-center gap-3 rounded-2xl px-4 py-3.5 shadow-soft ${
        item.is_checked ? 'bg-brand-sand/50' : 'bg-brand-paper'
      }`}
    >
      <Pressable
        onPress={() => toggleItem(item.id, !item.is_checked)}
        hitSlop={10}
        className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
          item.is_checked ? 'border-brand-olive bg-brand-olive' : 'border-brand-sand'
        }`}
      >
        {item.is_checked ? <Ionicons name="checkmark" size={16} color="#FBF7F1" /> : null}
      </Pressable>

      <View className="flex-1">
        <Text
          className={`font-sans text-[15px] ${item.is_checked ? 'text-brand-ember/40' : 'text-brand-cocoa'}`}
          style={item.is_checked ? { textDecorationLine: 'line-through' } : undefined}
        >
          {item.name}
        </Text>
        {item.quantity ? (
          <Text className="font-sans text-xs text-brand-ember/50">{item.quantity}</Text>
        ) : null}
      </View>

      <Pressable
        onPress={() => deleteItem(item.id)}
        hitSlop={10}
        className="h-8 w-8 items-center justify-center rounded-full active:bg-red-50"
      >
        <Ionicons name="trash-outline" size={17} color="#B89B82" />
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-brand-cream" edges={['top']}>
      {/* Header */}
      <View className="px-6 pb-2 pt-4">
        <Text className="font-sans-black text-[22px] tracking-tight text-brand-cocoa">
          Ma liste de courses
        </Text>
        <Text className="font-sans text-xs text-brand-ember/50">
          Tout ce qu'il vous faut pour la loubia
        </Text>
      </View>

      {/* Add form */}
      <View className="px-6 py-3">
        <View className="mb-2.5 flex-row items-center gap-2.5 rounded-2xl border border-brand-sand bg-brand-paper px-4 py-3">
          <Ionicons name="basket-outline" size={19} color="#BC3B2C" />
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ajouter un ingrédient…"
            placeholderTextColor="#B89B82"
            className="flex-1 font-sans text-base text-brand-cocoa"
            onSubmitEditing={onAdd}
            returnKeyType="done"
          />
        </View>
        <View className="flex-row items-center gap-2.5">
          <View className="flex-1 flex-row items-center gap-2.5 rounded-2xl border border-brand-sand bg-brand-paper px-4 py-3">
            <Ionicons name="cube-outline" size={17} color="#B89B82" />
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Quantité (facultatif)"
              placeholderTextColor="#B89B82"
              className="flex-1 font-sans text-sm text-brand-cocoa"
              onSubmitEditing={onAdd}
              returnKeyType="done"
            />
          </View>
          <Pressable
            onPress={onAdd}
            disabled={!name.trim() || adding}
            className={`h-[50px] w-[50px] items-center justify-center rounded-2xl ${
              name.trim() ? 'bg-brand-tomato active:bg-brand-ember' : 'bg-brand-sand'
            } ${!name.trim() || adding ? 'opacity-50' : ''}`}
          >
            <Ionicons name="add" size={26} color="#FBF7F1" />
          </Pressable>
        </View>
      </View>

      {/* Progress bar */}
      {total > 0 ? (
        <View className="px-6 pb-2">
          <View className="flex-row items-center justify-between">
            <Text className="font-sans-medium text-xs text-brand-ember/60">
              {checkedCount} / {total} cochés
            </Text>
            {checkedCount === total ? (
              <View className="flex-row items-center gap-1">
                <Ionicons name="checkmark-circle" size={13} color="#5A6A33" />
                <Text className="font-sans-semibold text-xs text-brand-olive">Tout est prêt !</Text>
              </View>
            ) : null}
          </View>
          <View className="mt-2 h-2 overflow-hidden rounded-full bg-brand-sand">
            <View
              className="h-full rounded-full bg-brand-olive"
              style={{ width: `${progress * 100}%` }}
            />
          </View>
        </View>
      ) : null}

      {/* Error banner */}
      {error ? (
        <View className="mx-6 mb-2 rounded-xl bg-red-50 px-4 py-2.5">
          <Text className="font-sans-medium text-xs text-red-600">{error}</Text>
        </View>
      ) : null}

      {/* List */}
      {loading && items.length === 0 ? (
        <LoadingState message="Chargement de votre liste…" />
      ) : items.length === 0 ? (
        <EmptyState
          icon="basket-outline"
          title="Votre liste est vide"
          message="Ajoutez les ingrédients dont vous avez besoin, ou ajoutez-les directement depuis la recette."
        />
      ) : (
        <FlatList
          data={sortedItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}
