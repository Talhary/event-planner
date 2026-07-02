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

  const upcomingEvents = EVENTS.filter((e) => e.id === 'neon-nights' || e.id === 'future-work');
  const nearbyEvents = EVENTS.filter(
    (e) => e.id === 'react-workshop' || e.id === 'street-food' || e.id === 'sketching-walk'
  );

  const filteredUpcoming =
    selectedCategory === 'All'
      ? upcomingEvents
      : upcomingEvents.filter((e) => e.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <ScrollView
      className="web-fade-in-up flex-1 bg-[#0F0F12] pt-12"
      showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="mb-6 flex-row items-center justify-between px-4">
        <View>
          <TouchableOpacity className="flex-row items-center">
            <MaterialCommunityIcons name="map-marker" size={16} color="#6366F1" />
            <Text className="ml-1 text-xs font-medium text-gray-400">New York</Text>
            <MaterialCommunityIcons name="chevron-down" size={16} color="white" />
          </TouchableOpacity>
          <Text className="mt-1 text-2xl font-bold text-white">Discover Events</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Image
            source={{
              uri:
                user.avatar ||
                'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
            }}
            className="h-10 w-10 rounded-full border border-gray-800"
          />
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View className="mb-6 flex-row items-center space-x-2 px-4">
        <View className="flex-1 flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-3 py-2.5">
          <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
          <TextInput
            placeholder="Search events, places..."
            placeholderTextColor="#6B7280"
            className="ml-2 flex-1 py-0 text-sm text-white"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() =>
              router.push({ pathname: '/search', params: { query: searchQuery } })
            }
          />
        </View>
        <TouchableOpacity
          onPress={() => router.push('/search')}
          className="ml-2 h-11 w-11 items-center justify-center rounded-xl border border-gray-800 bg-[#16161A]">
          <MaterialCommunityIcons name="tune" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Categories Horizontal Scroll */}
      <View className="mb-6">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-4">
          <TouchableOpacity
            onPress={() => setSelectedCategory('All')}
            className={`web-hover-tab mr-2 flex-row items-center rounded-full px-5 py-2.5 ${selectedCategory === 'All' ? 'bg-[#6366F1]' : 'border border-gray-800 bg-[#16161A]'}`}>
            <MaterialCommunityIcons name="grid" size={14} color="white" className="mr-1" />
            <Text className="ml-1 text-xs font-semibold text-white">All</Text>
          </TouchableOpacity>
          {CATEGORIES.slice(0, 5).map((category) => {
            const isSelected = selectedCategory === category.name;
            const iconName =
              category.id === 'music'
                ? 'music'
                : category.id === 'tech'
                  ? 'memory'
                  : category.id === 'sports'
                    ? 'trophy'
                    : category.id === 'food'
                      ? 'food-fork-drink'
                      : 'palette';
            return (
              <TouchableOpacity
                key={category.id}
                onPress={() => setSelectedCategory(category.name)}
                className={`web-hover-tab mr-2 flex-row items-center rounded-full px-5 py-2.5 ${isSelected ? 'bg-[#6366F1]' : 'border border-gray-800 bg-[#16161A]'}`}>
                <MaterialCommunityIcons
                  name={iconName as any}
                  size={14}
                  color={isSelected ? 'white' : '#9CA3AF'}
                  className="mr-1"
                />
                <Text
                  className={`ml-1 text-xs font-semibold ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Upcoming Events Section */}
      <View className="mb-6 px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-lg font-bold text-white">Upcoming Events</Text>
          <TouchableOpacity onPress={() => router.push('/search')}>
            <Text className="text-xs font-semibold text-[#6366F1]">See all</Text>
          </TouchableOpacity>
        </View>

        {filteredUpcoming.map((item) => (
          <TouchableOpacity
            key={item.id}
            className="web-hover-card mb-4 overflow-hidden rounded-2xl border border-gray-800 bg-[#16161A]"
            onPress={() => router.push(`/event-details/${item.id}`)}>
            <Image source={{ uri: item.image }} className="h-48 w-full" />

            {/* Category and Price tags absolute over image */}
            <View className="absolute left-3 top-3 rounded-full bg-[#6366F1] px-3 py-1">
              <Text className="text-[10px] font-bold text-white">{item.category}</Text>
            </View>
            <View
              className={`absolute right-3 top-3 rounded-full px-3 py-1 ${item.price === 0 ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`}>
              <Text className="text-[10px] font-bold text-white">
                {item.price === 0 ? 'Free' : `$${item.price}`}
              </Text>
            </View>

            <View className="p-4">
              <Text className="mb-2 text-base font-bold text-white">{item.title}</Text>

              <View className="mb-1 flex-row items-center">
                <MaterialCommunityIcons name="calendar" size={14} color="#9CA3AF" />
                <Text className="ml-1.5 text-xs text-gray-400">
                  {item.date} · {item.time.split(' - ')[0]}
                </Text>
              </View>

              <View className="mb-3 flex-row items-center">
                <MaterialCommunityIcons name="map-marker" size={14} color="#9CA3AF" />
                <Text className="ml-1.5 text-xs text-gray-400" numberOfLines={1}>
                  {item.location}
                </Text>
              </View>

              <View className="flex-row items-center justify-between border-t border-gray-800 pt-2">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons name="account-multiple" size={14} color="#9CA3AF" />
                  <Text className="ml-1.5 text-xs text-gray-400">{item.attendeesCount} going</Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push(`/event-details/${item.id}`)}
                  className="web-hover-button rounded-lg bg-[#6366F1] px-4 py-1.5">
                  <Text className="text-xs font-semibold text-white">RSVP</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Happening tonight banner */}
      <TouchableOpacity
        className="web-hover-card mx-4 mb-6 flex-row items-center justify-between rounded-xl border border-gray-800 bg-[#1E1E24] p-4"
        onPress={() => router.push('/search')}>
        <View className="flex-1 flex-row items-center pr-4">
          <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-[#6366F1]/10">
            <MaterialCommunityIcons name="flash" size={20} color="#6366F1" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-white">3 events happening tonight</Text>
            <Text className="mt-0.5 text-xs text-gray-400">Within 5 miles from you</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color="white" />
      </TouchableOpacity>

      {/* Nearby You Section */}
      <View className="mb-6 px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-lg font-bold text-white">Nearby You</Text>
          <TouchableOpacity onPress={() => router.push('/search')}>
            <Text className="text-xs font-semibold text-[#6366F1]">See all</Text>
          </TouchableOpacity>
        </View>

        {nearbyEvents.map((item) => (
          <TouchableOpacity
            key={item.id}
            className="web-hover-card mb-3 flex-row rounded-xl border border-gray-800 bg-[#16161A] p-3"
            onPress={() => router.push(`/event-details/${item.id}`)}>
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
                  <Text className="ml-1 text-[11px] text-gray-400">{item.date}</Text>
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
        ))}
      </View>

      {/* Browse by vibe */}
      <View className="mb-16 px-4">
        <Text className="mb-4 text-lg font-bold text-white">Browse by vibe</Text>
        <View className="flex-row flex-wrap gap-3">
          {[
            { name: 'Free Events', icon: 'tag-outline' },
            { name: 'This Weekend', icon: 'calendar-range-outline' },
            { name: 'Online', icon: 'web' },
            { name: 'Most Popular', icon: 'fire' },
            { name: 'New Nearby', icon: 'send-outline' },
            { name: 'Trending', icon: 'trending-up' },
          ].map((vibe, idx) => (
            <TouchableOpacity
              key={idx}
              className="web-hover-card w-[47%] items-center rounded-xl border border-gray-800 bg-[#16161A] p-4"
              onPress={() => router.push({ pathname: '/search', params: { filter: vibe.name } })}>
              <View className="mb-2 h-10 w-10 items-center justify-center rounded-full bg-[#1E1E24]">
                <MaterialCommunityIcons name={vibe.icon as any} size={20} color="#9CA3AF" />
              </View>
              <Text className="text-center text-xs font-semibold text-white">{vibe.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
