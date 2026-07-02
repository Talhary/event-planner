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
    setCategories(prev => [
      ...prev,
      { id: newId, name: newName, icon: newIcon, count: 0 }
    ]);
    setNewName('');
    setShowAddForm(false);
    Alert.alert('Success', 'Category added.');
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setCategories(prev => prev.filter(c => c.id !== id));
            Alert.alert('Deleted', `${name} category deleted.`);
          }
        }
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-6">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.canGoBack() ? router.back() : router.replace('/admin-panel')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-3 web-hover-button"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-bold text-white">Categories</Text>
            <Text className="text-gray-500 text-xs mt-0.5">Manage event categories & icons</Text>
          </View>
        </View>
        
        <TouchableOpacity
          onPress={() => setShowAddForm(!showAddForm)}
          className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center"
        >
          <MaterialCommunityIcons name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Add form */}
      {showAddForm && (
        <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-5 mb-6">
          <Text className="text-white text-sm font-bold mb-3">Add Event Category</Text>
          <TextInput
            placeholder="Category Name"
            placeholderTextColor="#4B5563"
            value={newName}
            onChangeText={setNewName}
            className="bg-[#1E1E24] border border-gray-800 rounded-xl px-4 py-2.5 text-white text-sm mb-3"
          />
          <TextInput
            placeholder="Icon Name (e.g. music, trophy, cpu)"
            placeholderTextColor="#4B5563"
            value={newIcon}
            onChangeText={setNewIcon}
            className="bg-[#1E1E24] border border-gray-800 rounded-xl px-4 py-2.5 text-white text-sm mb-4"
          />
          <TouchableOpacity
            onPress={handleAddCategory}
            className="bg-[#6366F1] py-3 rounded-xl items-center"
          >
            <Text className="text-white font-bold text-sm">Add Category</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Category List */}
      <View className="px-4">
        {categories.map((category) => (
          <View key={category.id} className="flex-row bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-3 items-center justify-between">
            <View className="flex-row items-center">
              <View className="w-9 h-9 bg-[#1E1E24] rounded-lg items-center justify-center mr-3">
                <MaterialCommunityIcons name={(category.icon || 'tag-outline') as any} size={18} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-white text-sm font-bold">{category.name}</Text>
                <Text className="text-gray-500 text-xs mt-0.5">{category.count} events</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => handleDelete(category.id, category.name)}
              className="w-8 h-8 bg-red-500/10 rounded-lg items-center justify-center"
            >
              <MaterialCommunityIcons name="trash-can-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
