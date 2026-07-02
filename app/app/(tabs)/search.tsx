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

  useEffect(() => {
    if (params.query) setSearchQuery(params.query);
    if (params.filter) setSelectedCategory(params.filter);
  }, [params.query, params.filter]);

  const filteredEvents = EVENTS.filter(event => {
    const matchesSearch = searchQuery === '' || 
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || 
      event.category.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'Free Events' && event.price === 0) ||
      (selectedCategory === 'This Weekend' && (event.date.includes('Sat') || event.date.includes('Sun')));

    return matchesSearch && matchesCategory;
  });

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header Search Bar */}
      <View className="px-4 mb-4 flex-row space-x-2 items-center">
        <View className="flex-1 flex-row items-center bg-[#16161A] px-3 py-2.5 rounded-xl border border-gray-800">
          <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
          <TextInput
            placeholder="Search events, organizers, vibe..."
            placeholderTextColor="#6B7280"
            className="flex-1 text-white ml-2 py-0 text-sm"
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
          {['All', 'Free Events', 'This Weekend', ...CATEGORIES.map(c => c.name)].map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full mr-2 ${isSelected ? 'bg-[#6366F1]' : 'bg-[#16161A] border border-gray-800'}`}
              >
                <Text className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content */}
      {searchQuery === '' && selectedCategory === 'All' ? (
        <ScrollView className="flex-1 px-4 mb-4" showsVerticalScrollIndicator={false}>
          {/* Categories Grid */}
          <Text className="text-lg font-bold text-white mb-4">Browse Categories</Text>
          <View className="flex-row flex-wrap justify-between gap-3 mb-6">
            {CATEGORIES.map((category) => {
              const iconName = category.icon;
              return (
                <TouchableOpacity
                  key={category.id}
                  onPress={() => setSelectedCategory(category.name)}
                  className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[47%] flex-row items-center"
                >
                  <View className="w-10 h-10 bg-[#6366F1]/10 rounded-full items-center justify-center mr-3">
                    <MaterialCommunityIcons name={iconName as any} size={20} color="#6366F1" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-xs font-bold" numberOfLines={1}>{category.name}</Text>
                    <Text className="text-gray-500 text-[10px]">{category.count} events</Text>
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
              <Text className="text-gray-400 mt-4 text-base font-semibold">No events found</Text>
              <Text className="text-gray-600 text-xs text-center px-6 mt-1">
                Try searching for something else or changing your filters.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/event-details/${item.id}`)}
              className="flex-row bg-[#16161A] border border-gray-800 rounded-xl p-3 mb-3"
            >
              <Image source={{ uri: item.image }} className="w-20 h-20 rounded-lg" />
              <View className="flex-1 ml-3 justify-between py-0.5">
                <View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-gray-500 text-[10px] font-bold uppercase">{item.category}</Text>
                    <Text className={`text-xs font-bold ${item.price === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                      {item.price === 0 ? 'Free' : `$${item.price}`}
                    </Text>
                  </View>
                  <Text className="text-white text-sm font-bold mt-1" numberOfLines={1}>{item.title}</Text>
                </View>
                <View>
                  <View className="flex-row items-center">
                    <MaterialCommunityIcons name="calendar" size={12} color="#9CA3AF" />
                    <Text className="text-gray-400 text-[11px] ml-1">{item.date} · {item.time.split(' - ')[0]}</Text>
                  </View>
                  <View className="flex-row items-center mt-0.5">
                    <MaterialCommunityIcons name="map-marker" size={12} color="#9CA3AF" />
                    <Text className="text-gray-400 text-[11px] ml-1" numberOfLines={1}>{item.location.split(',')[0]}</Text>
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
