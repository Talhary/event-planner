import React, { useState } from 'react';
import {
  ScrollView,
  View,
  TouchableOpacity,
  TextInput,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter, Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const CATEGORIES_LIST = ['Music', 'Tech', 'Sports', 'Food', 'Art', 'Outdoors'];

export default function CreateEventScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Music');
  const [date, setDate] = useState('Jun 14, 2025');
  const [time, setTime] = useState('8:00 PM');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('200');
  const [price, setPrice] = useState('0.00');
  const [isPublic, setIsPublic] = useState(true);

  const handlePublish = () => {
    // Navigate back or to events
    router.replace('/(tabs)/my-events');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#0F0F12]">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        className="flex-1 px-4 pt-12"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View className="mb-6 flex-row items-center">
          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/organizer-dashboard')
            }
            className="web-hover-button mr-3 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-white">Create Event</Text>
        </View>

        {/* Add Event Photo block */}
        <TouchableOpacity className="mb-6 h-44 w-full items-center justify-center rounded-2xl border-2 border-dashed border-gray-800 bg-[#16161A]">
          <View className="mb-2 h-11 w-11 items-center justify-center rounded-full bg-[#1E1E24]">
            <MaterialCommunityIcons name="camera" size={20} color="#9CA3AF" />
          </View>
          <Text className="text-xs font-semibold text-gray-400">Add event photo</Text>
        </TouchableOpacity>

        {/* Form Fields */}
        <View className="space-y-5">
          {/* Title */}
          <View className="mb-4">
            <Text className="mb-1.5 text-xs font-medium text-gray-400">Event Title *</Text>
            <TextInput
              placeholder="e.g. Brooklyn Jazz Night"
              placeholderTextColor="#6B7280"
              value={title}
              onChangeText={setTitle}
              className="rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3 text-sm text-white"
            />
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text className="mb-1.5 text-xs font-medium text-gray-400">Description</Text>
            <TextInput
              placeholder="Describe your event..."
              placeholderTextColor="#6B7280"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ textAlignVertical: 'top' }}
              className="h-28 rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3 text-sm text-white"
            />
          </View>

          {/* Category Selector */}
          <View className="mb-4">
            <Text className="mb-2 text-xs font-medium text-gray-400">Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {CATEGORIES_LIST.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <TouchableOpacity
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    className={`mr-2 rounded-full border px-4 py-2 ${
                      isSelected ? 'border-[#6366F1] bg-[#6366F1]' : 'border-gray-800 bg-[#1E1E24]'
                    }`}>
                    <Text
                      className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Date & Start Time (2 columns) */}
          <View className="mb-4 flex-row space-x-4">
            <View className="mr-2 flex-1">
              <Text className="mb-1.5 text-xs font-medium text-gray-400">Date *</Text>
              <TouchableOpacity className="flex-row items-center justify-between rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3">
                <Text className="text-sm text-white">{date}</Text>
                <MaterialCommunityIcons name="calendar" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <View className="ml-2 flex-1">
              <Text className="mb-1.5 text-xs font-medium text-gray-400">Start Time *</Text>
              <TouchableOpacity className="flex-row items-center justify-between rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3">
                <Text className="text-sm text-white">{time}</Text>
                <MaterialCommunityIcons name="clock-outline" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Location */}
          <View className="mb-4">
            <Text className="mb-1.5 text-xs font-medium text-gray-400">Location *</Text>
            <View className="flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3">
              <MaterialCommunityIcons name="map-marker-outline" size={18} color="#9CA3AF" />
              <TextInput
                placeholder="Search for a venue or address..."
                placeholderTextColor="#6B7280"
                value={location}
                onChangeText={setLocation}
                className="ml-2 flex-1 py-0 text-sm text-white"
              />
            </View>
          </View>

          {/* Capacity & Ticket Price (2 columns) */}
          <View className="mb-6 flex-row space-x-4">
            <View className="mr-2 flex-1">
              <Text className="mb-1.5 text-xs font-medium text-gray-400">Capacity</Text>
              <TextInput
                placeholder="200"
                placeholderTextColor="#6B7280"
                value={capacity}
                onChangeText={setCapacity}
                keyboardType="numeric"
                className="rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3 text-sm text-white"
              />
            </View>
            <View className="ml-2 flex-1">
              <Text className="mb-1.5 text-xs font-medium text-gray-400">Ticket Price</Text>
              <View className="flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3">
                <Text className="mr-1.5 text-sm text-gray-400">$</Text>
                <TextInput
                  placeholder="0.00"
                  placeholderTextColor="#6B7280"
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                  className="flex-1 py-0 text-sm text-white"
                />
              </View>
            </View>
          </View>

          {/* Switch Public/Private */}
          <View className="mb-6 flex-row items-center justify-between rounded-xl border border-gray-800 bg-[#16161A] p-4">
            <View className="mr-4 flex-1 flex-row items-center">
              <MaterialCommunityIcons name="earth" size={20} color="#9CA3AF" />
              <View className="ml-3">
                <Text className="text-sm font-semibold text-white">Public Event</Text>
                <Text className="mt-0.5 text-xs text-gray-500">Anyone can find and join</Text>
              </View>
            </View>
            <Switch
              value={isPublic}
              onValueChange={setIsPublic}
              trackColor={{ false: '#2D2D35', true: '#6366F1' }}
              thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
            />
          </View>

          {/* Publish Button */}
          <TouchableOpacity
            onPress={handlePublish}
            className="mb-8 mt-2 items-center justify-center rounded-xl bg-[#6366F1] py-4">
            <Text className="text-sm font-extrabold uppercase tracking-wider text-white">
              Publish Event
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
