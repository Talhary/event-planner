import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, TextInput, Switch, KeyboardAvoidingView, Platform } from 'react-native';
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
      behavior={Platform.OS === 'ios' ? "padding" : "height"}
      className="flex-1 bg-[#0F0F12]"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView className="flex-1 px-4 pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* Header */}
        <View className="flex-row items-center mb-6">
          <TouchableOpacity 
            onPress={() => router.canGoBack() ? router.back() : router.replace('/organizer-dashboard')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-3 web-hover-button"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-white">Create Event</Text>
        </View>

        {/* Add Event Photo block */}
        <TouchableOpacity className="w-full h-44 bg-[#16161A] border-2 border-dashed border-gray-800 rounded-2xl items-center justify-center mb-6">
          <View className="w-11 h-11 bg-[#1E1E24] rounded-full items-center justify-center mb-2">
            <MaterialCommunityIcons name="camera" size={20} color="#9CA3AF" />
          </View>
          <Text className="text-gray-400 text-xs font-semibold">Add event photo</Text>
        </TouchableOpacity>

        {/* Form Fields */}
        <View className="space-y-5">
          {/* Title */}
          <View className="mb-4">
            <Text className="text-gray-400 text-xs mb-1.5 font-medium">Event Title *</Text>
            <TextInput
              placeholder="e.g. Brooklyn Jazz Night"
              placeholderTextColor="#6B7280"
              value={title}
              onChangeText={setTitle}
              className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 text-white text-sm"
            />
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text className="text-gray-400 text-xs mb-1.5 font-medium">Description</Text>
            <TextInput
              placeholder="Describe your event..."
              placeholderTextColor="#6B7280"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ textAlignVertical: 'top' }}
              className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 text-white text-sm h-28"
            />
          </View>

          {/* Category Selector */}
          <View className="mb-4">
            <Text className="text-gray-400 text-xs mb-2 font-medium">Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {CATEGORIES_LIST.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <TouchableOpacity
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full mr-2 border ${
                      isSelected 
                        ? 'bg-[#6366F1] border-[#6366F1]' 
                        : 'bg-[#1E1E24] border-gray-800'
                    }`}
                  >
                    <Text className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Date & Start Time (2 columns) */}
          <View className="flex-row space-x-4 mb-4">
            <View className="flex-1 mr-2">
              <Text className="text-gray-400 text-xs mb-1.5 font-medium">Date *</Text>
              <TouchableOpacity className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 flex-row justify-between items-center">
                <Text className="text-white text-sm">{date}</Text>
                <MaterialCommunityIcons name="calendar" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <View className="flex-1 ml-2">
              <Text className="text-gray-400 text-xs mb-1.5 font-medium">Start Time *</Text>
              <TouchableOpacity className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 flex-row justify-between items-center">
                <Text className="text-white text-sm">{time}</Text>
                <MaterialCommunityIcons name="clock-outline" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Location */}
          <View className="mb-4">
            <Text className="text-gray-400 text-xs mb-1.5 font-medium">Location *</Text>
            <View className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 flex-row items-center">
              <MaterialCommunityIcons name="map-marker-outline" size={18} color="#9CA3AF" />
              <TextInput
                placeholder="Search for a venue or address..."
                placeholderTextColor="#6B7280"
                value={location}
                onChangeText={setLocation}
                className="flex-1 text-white text-sm ml-2 py-0"
              />
            </View>
          </View>

          {/* Capacity & Ticket Price (2 columns) */}
          <View className="flex-row space-x-4 mb-6">
            <View className="flex-1 mr-2">
              <Text className="text-gray-400 text-xs mb-1.5 font-medium">Capacity</Text>
              <TextInput
                placeholder="200"
                placeholderTextColor="#6B7280"
                value={capacity}
                onChangeText={setCapacity}
                keyboardType="numeric"
                className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 text-white text-sm"
              />
            </View>
            <View className="flex-1 ml-2">
              <Text className="text-gray-400 text-xs mb-1.5 font-medium">Ticket Price</Text>
              <View className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 flex-row items-center">
                <Text className="text-gray-400 text-sm mr-1.5">$</Text>
                <TextInput
                  placeholder="0.00"
                  placeholderTextColor="#6B7280"
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                  className="flex-1 text-white text-sm py-0"
                />
              </View>
            </View>
          </View>

          {/* Switch Public/Private */}
          <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 flex-row justify-between items-center mb-6">
            <View className="flex-row items-center flex-1 mr-4">
              <MaterialCommunityIcons name="earth" size={20} color="#9CA3AF" />
              <View className="ml-3">
                <Text className="text-white text-sm font-semibold">Public Event</Text>
                <Text className="text-gray-500 text-xs mt-0.5">Anyone can find and join</Text>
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
            className="bg-[#6366F1] py-4 rounded-xl items-center justify-center mt-2 mb-8"
          >
            <Text className="text-white font-extrabold text-sm uppercase tracking-wider">Publish Event</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}
