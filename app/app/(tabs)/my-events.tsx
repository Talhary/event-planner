import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EVENTS } from 'libs/mock-db';

export default function MyEventsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'saved'>('upcoming');

  const upcomingEvents = EVENTS.filter((e) => e.id === 'neon-nights' || e.id === 'ai-ml-bootcamp');
  const pastEvents = EVENTS.filter(
    (e) => e.id === 'street-food' || e.id === 'react-workshop' || e.id === 'brooklyn-5k'
  );
  const savedEvents = EVENTS.filter((e) => e.id === 'future-work' || e.id === 'sketching-walk');

  const renderEventCard = (item: (typeof EVENTS)[0], isUpcoming: boolean, isPast: boolean) => (
    <TouchableOpacity
      key={item.id}
      className="mb-3 flex-row rounded-xl border border-gray-800 bg-[#16161A] p-3"
      onPress={() => router.push(`/event-details/${item.id}`)}>
      <Image source={{ uri: item.image }} className="h-20 w-20 rounded-lg" />
      <View className="ml-3 flex-1 justify-between py-0.5">
        <View>
          <View className="flex-row items-center justify-between">
            <Text className="text-[10px] font-bold uppercase text-gray-500">{item.category}</Text>
            {isUpcoming ? (
              <View className="rounded bg-black px-2 py-0.5">
                <Text className="text-[9px] font-bold text-[#10B881]">Confirmed</Text>
              </View>
            ) : (
              <Text
                className={`text-xs font-bold ${item.price === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                {item.price === 0 ? 'Free' : `$${item.price}`}
              </Text>
            )}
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
  );

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header */}
      <View className="mb-4 flex-row items-center justify-between px-4">
        <Text className="text-2xl font-bold text-white">My Events</Text>
        <TouchableOpacity
          onPress={() => router.push('/create-event')}
          className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
          <MaterialCommunityIcons name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Custom Switch Tab */}
      <View className="mx-4 mb-6 flex-row rounded-xl border border-gray-800 bg-[#16161A] p-1">
        {(['upcoming', 'past', 'saved'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`flex-1 items-center rounded-lg py-2.5 ${isActive ? 'bg-[#6366F1]' : ''}`}>
              <Text
                className={`text-xs font-bold capitalize ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Events List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {activeTab === 'upcoming' && (
          <View className="mb-6">
            <Text className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-500">
              {upcomingEvents.length} UPCOMING EVENTS
            </Text>
            {upcomingEvents.map((e) => renderEventCard(e, true, false))}

            <Text className="mb-4 mt-6 text-xs font-bold uppercase tracking-wider text-gray-500">
              {pastEvents.length} PAST EVENTS
            </Text>
            {pastEvents.map((e) => renderEventCard(e, false, true))}
          </View>
        )}

        {activeTab === 'past' && (
          <View className="mb-6">
            <Text className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-500">
              {pastEvents.length} PAST EVENTS
            </Text>
            {pastEvents.map((e) => renderEventCard(e, false, true))}
          </View>
        )}

        {activeTab === 'saved' && (
          <View className="mb-6">
            <Text className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-500">
              {savedEvents.length} SAVED EVENTS
            </Text>
            {savedEvents.map((e) => renderEventCard(e, false, false))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
