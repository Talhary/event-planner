import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EVENTS } from 'libs/mock-db';

export default function MyEventsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'saved'>('upcoming');

  const upcomingEvents = EVENTS.filter(e => e.id === 'neon-nights' || e.id === 'ai-ml-bootcamp');
  const pastEvents = EVENTS.filter(e => e.id === 'street-food' || e.id === 'react-workshop' || e.id === 'brooklyn-5k');
  const savedEvents = EVENTS.filter(e => e.id === 'future-work' || e.id === 'sketching-walk');

  const renderEventCard = (item: typeof EVENTS[0], isUpcoming: boolean, isPast: boolean) => (
    <TouchableOpacity
      key={item.id}
      className="flex-row bg-[#16161A] border border-gray-800 rounded-xl p-3 mb-3"
      onPress={() => router.push(`/event-details/${item.id}`)}
    >
      <Image source={{ uri: item.image }} className="w-20 h-20 rounded-lg" />
      <View className="flex-1 ml-3 justify-between py-0.5">
        <View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-500 text-[10px] font-bold uppercase">{item.category}</Text>
            {isUpcoming ? (
              <View className="bg-black px-2 py-0.5 rounded">
                <Text className="text-[#10B881] text-[9px] font-bold">Confirmed</Text>
              </View>
            ) : (
              <Text className={`text-xs font-bold ${item.price === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                {item.price === 0 ? 'Free' : `$${item.price}`}
              </Text>
            )}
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
  );

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-4">
        <Text className="text-2xl font-bold text-white">My Events</Text>
        <TouchableOpacity
          onPress={() => router.push('/create-event')}
          className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center"
        >
          <MaterialCommunityIcons name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Custom Switch Tab */}
      <View className="mx-4 mb-6 bg-[#16161A] border border-gray-800 p-1 rounded-xl flex-row">
        {(['upcoming', 'past', 'saved'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg items-center ${isActive ? 'bg-[#6366F1]' : ''}`}
            >
              <Text className={`text-xs font-bold capitalize ${isActive ? 'text-white' : 'text-gray-400'}`}>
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
            <Text className="text-gray-500 text-xs font-bold tracking-wider mb-4 uppercase">
              {upcomingEvents.length} UPCOMING EVENTS
            </Text>
            {upcomingEvents.map(e => renderEventCard(e, true, false))}

            <Text className="text-gray-500 text-xs font-bold tracking-wider mt-6 mb-4 uppercase">
              {pastEvents.length} PAST EVENTS
            </Text>
            {pastEvents.map(e => renderEventCard(e, false, true))}
          </View>
        )}

        {activeTab === 'past' && (
          <View className="mb-6">
            <Text className="text-gray-500 text-xs font-bold tracking-wider mb-4 uppercase">
              {pastEvents.length} PAST EVENTS
            </Text>
            {pastEvents.map(e => renderEventCard(e, false, true))}
          </View>
        )}

        {activeTab === 'saved' && (
          <View className="mb-6">
            <Text className="text-gray-500 text-xs font-bold tracking-wider mb-4 uppercase">
              {savedEvents.length} SAVED EVENTS
            </Text>
            {savedEvents.map(e => renderEventCard(e, false, false))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
