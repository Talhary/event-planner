import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, TextInput, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CATEGORIES } from '../../libs/mock-db';

export default function CategoryManagementScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState(CATEGORIES);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('tag-outline');

  const handleAddCategory = () => {
    if (!newName) {
      Alert.alert('Error', 'Please enter a category name.');
      return;
    }
    const newId = newName.toLowerCase().replace(/\s+/g, '-');
    setCategories((prev) => [...prev, { id: newId, name: newName, icon: newIcon, count: 0 }]);
    setNewName('');
    setShowAddForm(false);
    Alert.alert('Success', 'Category added.');
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Category', `Are you sure you want to delete ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setCategories((prev) => prev.filter((c) => c.id !== id));
          Alert.alert('Deleted', `${name} category deleted.`);
        },
      },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-[#0F0F12] pt-12"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="mb-6 flex-row items-center justify-between px-4">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin-panel'))}
            className="web-hover-button mr-3 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-bold text-white">Categories</Text>
            <Text className="mt-0.5 text-xs text-gray-500">Manage event categories & icons</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setShowAddForm(!showAddForm)}
          className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
          <MaterialCommunityIcons name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Add form */}
      {showAddForm && (
        <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-5">
          <Text className="mb-3 text-sm font-bold text-white">Add Event Category</Text>
          <TextInput
            placeholder="Category Name"
            placeholderTextColor="#4B5563"
            value={newName}
            onChangeText={setNewName}
            className="mb-3 rounded-xl border border-gray-800 bg-[#1E1E24] px-4 py-2.5 text-sm text-white"
          />
          <TextInput
            placeholder="Icon Name (e.g. music, trophy, cpu)"
            placeholderTextColor="#4B5563"
            value={newIcon}
            onChangeText={setNewIcon}
            className="mb-4 rounded-xl border border-gray-800 bg-[#1E1E24] px-4 py-2.5 text-sm text-white"
          />
          <TouchableOpacity
            onPress={handleAddCategory}
            className="items-center rounded-xl bg-[#6366F1] py-3">
            <Text className="text-sm font-bold text-white">Add Category</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Category List */}
      <View className="px-4">
        {categories.map((category) => (
          <View
            key={category.id}
            className="mb-3 flex-row items-center justify-between rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View className="flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-lg bg-[#1E1E24]">
                <MaterialCommunityIcons
                  name={(category.icon || 'tag-outline') as any}
                  size={18}
                  color="#9CA3AF"
                />
              </View>
              <View>
                <Text className="text-sm font-bold text-white">{category.name}</Text>
                <Text className="mt-0.5 text-xs text-gray-500">{category.count} events</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => handleDelete(category.id, category.name)}
              className="h-8 w-8 items-center justify-center rounded-lg bg-red-500/10">
              <MaterialCommunityIcons name="trash-can-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
