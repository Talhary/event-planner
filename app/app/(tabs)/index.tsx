import React, { useState, useEffect } from 'react';
import { ScrollView, View, Image, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter, Redirect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EVENTS, CATEGORIES } from 'libs/mock-db';
import { useAuth } from '../../libs/auth-context';

export default function HomeBrowseEvents() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) {
    return <Redirect href="/auth" />;
  }

  if (user.role === 'Organizer') {
    return <Redirect href="/organizer-dashboard" />;
  }

  if (user.role === 'Admin') {
    return <Redirect href="/admin-panel" />;
  }

  const upcomingEvents = EVENTS.filter(e => e.id === 'neon-nights' || e.id === 'future-work');
  const nearbyEvents = EVENTS.filter(e => e.id === 'react-workshop' || e.id === 'street-food' || e.id === 'sketching-walk');

  const filteredUpcoming = selectedCategory === 'All' 
    ? upcomingEvents 
    : upcomingEvents.filter(e => e.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12 web-fade-in-up" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-6">
        <View>
          <TouchableOpacity className="flex-row items-center">
            <MaterialCommunityIcons name="map-marker" size={16} color="#6366F1" />
            <Text className="text-gray-400 text-xs ml-1 font-medium">New York</Text>
            <MaterialCommunityIcons name="chevron-down" size={16} color="white" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-white mt-1">Discover Events</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Image 
            source={{ uri: user.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80' }} 
            className="w-10 h-10 rounded-full border border-gray-800"
          />
        </TouchableOpacity>
      </View>


      {/* Search Input */}
      <View className="px-4 mb-6 flex-row space-x-2 items-center">
        <View className="flex-1 flex-row items-center bg-[#16161A] px-3 py-2.5 rounded-xl border border-gray-800">
          <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
          <TextInput
            placeholder="Search events, places..."
            placeholderTextColor="#6B7280"
            className="flex-1 text-white ml-2 py-0 text-sm"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => router.push({ pathname: '/search', params: { query: searchQuery } })}
          />
        </View>
        <TouchableOpacity 
          onPress={() => router.push('/search')}
          className="w-11 h-11 bg-[#16161A] border border-gray-800 rounded-xl items-center justify-center ml-2"
        >
          <MaterialCommunityIcons name="tune" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Categories Horizontal Scroll */}
      <View className="mb-6">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-4">
          <TouchableOpacity 
            onPress={() => setSelectedCategory('All')}
            className={`px-5 py-2.5 rounded-full mr-2 flex-row items-center web-hover-tab ${selectedCategory === 'All' ? 'bg-[#6366F1]' : 'bg-[#16161A] border border-gray-800'}`}
          >
            <MaterialCommunityIcons name="grid" size={14} color="white" className="mr-1" />
            <Text className="text-white text-xs font-semibold ml-1">All</Text>
          </TouchableOpacity>
          {CATEGORIES.slice(0, 5).map((category) => {
            const isSelected = selectedCategory === category.name;
            const iconName = category.id === 'music' ? 'music' : category.id === 'tech' ? 'memory' : category.id === 'sports' ? 'trophy' : category.id === 'food' ? 'food-fork-drink' : 'palette';
            return (
              <TouchableOpacity 
                key={category.id}
                onPress={() => setSelectedCategory(category.name)}
                className={`px-5 py-2.5 rounded-full mr-2 flex-row items-center web-hover-tab ${isSelected ? 'bg-[#6366F1]' : 'bg-[#16161A] border border-gray-800'}`}
              >
                <MaterialCommunityIcons name={iconName as any} size={14} color={isSelected ? 'white' : '#9CA3AF'} className="mr-1" />
                <Text className={`text-xs font-semibold ml-1 ${isSelected ? 'text-white' : 'text-gray-400'}`}>{category.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Upcoming Events Section */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-bold text-white">Upcoming Events</Text>
          <TouchableOpacity onPress={() => router.push('/search')}>
            <Text className="text-[#6366F1] text-xs font-semibold">See all</Text>
          </TouchableOpacity>
        </View>

        {filteredUpcoming.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            className="bg-[#16161A] border border-gray-800 rounded-2xl overflow-hidden mb-4 web-hover-card"
            onPress={() => router.push(`/event-details/${item.id}`)}
          >
            <Image source={{ uri: item.image }} className="w-full h-48" />
            
            {/* Category and Price tags absolute over image */}
            <View className="absolute top-3 left-3 bg-[#6366F1] px-3 py-1 rounded-full">
              <Text className="text-white text-[10px] font-bold">{item.category}</Text>
            </View>
            <View className={`absolute top-3 right-3 px-3 py-1 rounded-full ${item.price === 0 ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`}>
              <Text className="text-white text-[10px] font-bold">{item.price === 0 ? 'Free' : `$${item.price}`}</Text>
            </View>

            <View className="p-4">
              <Text className="text-base font-bold text-white mb-2">{item.title}</Text>
              
              <View className="flex-row items-center mb-1">
                <MaterialCommunityIcons name="calendar" size={14} color="#9CA3AF" />
                <Text className="text-gray-400 text-xs ml-1.5">{item.date} · {item.time.split(' - ')[0]}</Text>
              </View>

              <View className="flex-row items-center mb-3">
                <MaterialCommunityIcons name="map-marker" size={14} color="#9CA3AF" />
                <Text className="text-gray-400 text-xs ml-1.5" numberOfLines={1}>{item.location}</Text>
              </View>

              <View className="flex-row justify-between items-center pt-2 border-t border-gray-800">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons name="account-multiple" size={14} color="#9CA3AF" />
                  <Text className="text-gray-400 text-xs ml-1.5">{item.attendeesCount} going</Text>
                </View>
                <TouchableOpacity 
                  onPress={() => router.push(`/event-details/${item.id}`)}
                  className="bg-[#6366F1] px-4 py-1.5 rounded-lg web-hover-button"
                >
                  <Text className="text-white text-xs font-semibold">RSVP</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Happening tonight banner */}
      <TouchableOpacity 
        className="mx-4 bg-[#1E1E24] border border-gray-800 rounded-xl p-4 mb-6 flex-row items-center justify-between web-hover-card"
        onPress={() => router.push('/search')}
      >
        <View className="flex-row items-center flex-1 pr-4">
          <View className="w-10 h-10 bg-[#6366F1]/10 rounded-full items-center justify-center mr-3">
            <MaterialCommunityIcons name="flash" size={20} color="#6366F1" />
          </View>
          <View className="flex-1">
            <Text className="text-white text-sm font-semibold">3 events happening tonight</Text>
            <Text className="text-gray-400 text-xs mt-0.5">Within 5 miles from you</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color="white" />
      </TouchableOpacity>

      {/* Nearby You Section */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-bold text-white">Nearby You</Text>
          <TouchableOpacity onPress={() => router.push('/search')}>
            <Text className="text-[#6366F1] text-xs font-semibold">See all</Text>
          </TouchableOpacity>
        </View>

        {nearbyEvents.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            className="flex-row bg-[#16161A] border border-gray-800 rounded-xl p-3 mb-3 web-hover-card"
            onPress={() => router.push(`/event-details/${item.id}`)}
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
                  <Text className="text-gray-400 text-[11px] ml-1">{item.date}</Text>
                </View>
                <View className="flex-row items-center mt-0.5">
                  <MaterialCommunityIcons name="map-marker" size={12} color="#9CA3AF" />
                  <Text className="text-gray-400 text-[11px] ml-1" numberOfLines={1}>{item.location.split(',')[0]}</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Browse by vibe */}
      <View className="px-4 mb-16">
        <Text className="text-lg font-bold text-white mb-4">Browse by vibe</Text>
        <View className="flex-row flex-wrap gap-3">
          {[
            { name: 'Free Events', icon: 'tag-outline' },
            { name: 'This Weekend', icon: 'calendar-range-outline' },
            { name: 'Online', icon: 'web' },
            { name: 'Most Popular', icon: 'fire' },
            { name: 'New Nearby', icon: 'send-outline' },
            { name: 'Trending', icon: 'trending-up' }
          ].map((vibe, idx) => (
            <TouchableOpacity 
              key={idx}
              className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[47%] items-center web-hover-card"
              onPress={() => router.push({ pathname: '/search', params: { filter: vibe.name } })}
            >
              <View className="w-10 h-10 bg-[#1E1E24] rounded-full items-center justify-center mb-2">
                <MaterialCommunityIcons name={vibe.icon as any} size={20} color="#9CA3AF" />
              </View>
              <Text className="text-white text-xs font-semibold text-center">{vibe.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}