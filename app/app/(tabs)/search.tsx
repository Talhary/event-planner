import React, { useState, useEffect } from 'react';
import { View, ScrollView, TextInput, TouchableOpacity, FlatList, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EVENTS, CATEGORIES } from 'libs/mock-db';

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();
  const [searchQuery, setSearchQuery] = useState(params.query || '');
  const [selectedCategory, setSelectedCategory] = useState(params.filter || 'All');

  const [prevQuery, setPrevQuery] = useState(params.query);
  const [prevFilter, setPrevFilter] = useState(params.filter);

  if (params.query !== prevQuery || params.filter !== prevFilter) {
    setPrevQuery(params.query);
    setPrevFilter(params.filter);
    setSearchQuery(params.query || '');
    setSelectedCategory(params.filter || 'All');
  }

  const filteredEvents = EVENTS.filter((event) => {
    const matchesSearch =
      searchQuery === '' ||
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      event.category.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'Free Events' && event.price === 0) ||
      (selectedCategory === 'This Weekend' &&
        (event.date.includes('Sat') || event.date.includes('Sun')));

    return matchesSearch && matchesCategory;
  });

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header Search Bar */}
      <View className="mb-4 flex-row items-center space-x-2 px-4">
        <View className="flex-1 flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-3 py-2.5">
          <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
          <TextInput
            placeholder="Search events, organizers, vibe..."
            placeholderTextColor="#6B7280"
            className="ml-2 flex-1 py-0 text-sm text-white"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Quick Filters */}
      <View className="mb-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-4">
          {['All', 'Free Events', 'This Weekend', ...CATEGORIES.map((c) => c.name)].map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                className={`mr-2 rounded-full px-4 py-2 ${isSelected ? 'bg-[#6366F1]' : 'border border-gray-800 bg-[#16161A]'}`}>
                <Text
                  className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content */}
      {searchQuery === '' && selectedCategory === 'All' ? (
        <ScrollView className="mb-4 flex-1 px-4" showsVerticalScrollIndicator={false}>
          {/* Categories Grid */}
          <Text className="mb-4 text-lg font-bold text-white">Browse Categories</Text>
          <View className="mb-6 flex-row flex-wrap justify-between gap-3">
            {CATEGORIES.map((category) => {
              const iconName = category.icon;
              return (
                <TouchableOpacity
                  key={category.id}
                  onPress={() => setSelectedCategory(category.name)}
                  className="w-[47%] flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] p-4">
                  <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-[#6366F1]/10">
                    <MaterialCommunityIcons name={iconName as any} size={20} color="#6366F1" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-white" numberOfLines={1}>
                      {category.name}
                    </Text>
                    <Text className="text-[10px] text-gray-500">{category.count} events</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          className="flex-1 px-4"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <MaterialCommunityIcons name="calendar-search" size={64} color="#374151" />
              <Text className="mt-4 text-base font-semibold text-gray-400">No events found</Text>
              <Text className="mt-1 px-6 text-center text-xs text-gray-600">
                Try searching for something else or changing your filters.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/event-details/${item.id}`)}
              className="mb-3 flex-row rounded-xl border border-gray-800 bg-[#16161A] p-3">
              <Image source={{ uri: item.image }} className="h-20 w-20 rounded-lg" />
              <View className="ml-3 flex-1 justify-between py-0.5">
                <View>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[10px] font-bold uppercase text-gray-500">
                      {item.category}
                    </Text>
                    <Text
                      className={`text-xs font-bold ${item.price === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                      {item.price === 0 ? 'Free' : `$${item.price}`}
                    </Text>
                  </View>
                  <Text className="mt-1 text-sm font-bold text-white" numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
                <View>
                  <View className="flex-row items-center">
                    <MaterialCommunityIcons name="calendar" size={12} color="#9CA3AF" />
                    <Text className="ml-1 text-[11px] text-gray-400">
                      {item.date} · {item.time.split(' - ')[0]}
                    </Text>
                  </View>
                  <View className="mt-0.5 flex-row items-center">
                    <MaterialCommunityIcons name="map-marker" size={12} color="#9CA3AF" />
                    <Text className="ml-1 text-[11px] text-gray-400" numberOfLines={1}>
                      {item.location.split(',')[0]}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
