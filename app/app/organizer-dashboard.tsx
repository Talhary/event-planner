import React from 'react';
import { ScrollView, View, TouchableOpacity, Image, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ORGANIZER_STATS, EVENTS } from 'libs/mock-db';

export default function OrganizerDashboardScreen() {
  const router = useRouter();

  const activeEvents = EVENTS.slice(0, 2);

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-6">
        <View className="flex-row items-center">
          <Text className="text-xl font-bold text-white">Organizer Dashboard</Text>
        </View>
        <View className="flex-row space-x-2">
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-2"
          >
            <MaterialCommunityIcons name="cog-outline" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/create-event')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center"
          >
            <MaterialCommunityIcons name="plus" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Grid */}
      <View className="px-4 flex-row flex-wrap gap-3 justify-between mb-6">
        {/* Total Events */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="calendar" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ORGANIZER_STATS.totalEventsGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ORGANIZER_STATS.totalEvents}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Total Events</Text>
        </View>

        {/* Registrations */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="account-multiple" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ORGANIZER_STATS.registrationsGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ORGANIZER_STATS.registrations}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Registrations</Text>
        </View>

        {/* Views */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="eye" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ORGANIZER_STATS.viewsGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ORGANIZER_STATS.views}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Views</Text>
        </View>

        {/* Revenue */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="currency-usd" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ORGANIZER_STATS.revenueGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ORGANIZER_STATS.revenue}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Revenue</Text>
        </View>
      </View>

      {/* Revenue chart mockup block */}
      <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-5 mb-6">
        <View className="flex-row justify-between items-center mb-5">
          <Text className="text-white text-sm font-bold">Revenue This Month</Text>
          <Text className="text-gray-500 text-xs font-semibold">Jun 2025</Text>
        </View>

        {/* Simple Bar Chart Mockup */}
        <View className="flex-row justify-between items-end h-28 px-2">
          {[
            { day: 'M', height: 40 },
            { day: 'T', height: 75 },
            { day: 'W', height: 35 },
            { day: 'T', height: 95 },
            { day: 'F', height: 60 },
            { day: 'S', height: 110 },
            { day: 'S', height: 85 }
          ].map((bar, idx) => (
            <View key={idx} className="items-center flex-1">
              <View className="w-6 bg-[#25252E] rounded-md h-full justify-end overflow-hidden">
                <View
                  style={{ height: bar.height }}
                  className={`w-full rounded-md ${idx === 5 ? 'bg-[#6366F1]' : 'bg-[#6366F1]/40'}`}
                />
              </View>
              <Text className="text-gray-500 text-[10px] mt-2 font-bold">{bar.day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Active Events Section */}
      <View className="px-4 mb-6">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-bold text-white">Active Events</Text>
          <TouchableOpacity>
            <Text className="text-[#6366F1] text-xs font-semibold">See all</Text>
          </TouchableOpacity>
        </View>

        {activeEvents.map((item) => (
          <TouchableOpacity
            key={item.id}
            className="flex-row bg-[#16161A] border border-gray-800 rounded-xl p-3 mb-3"
            onPress={() => router.push(`/event-details/${item.id}`)}
          >
            <Image source={{ uri: item.image }} className="w-16 h-16 rounded-lg" />
            <View className="flex-1 ml-3 justify-between py-0.5">
              <View>
                <View className="flex-row justify-between items-center">
                  <Text className="text-gray-500 text-[10px] font-bold uppercase">{item.category}</Text>
                  <Text className={`text-[10px] font-bold ${item.id === 'neon-nights' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                    {item.id === 'neon-nights' ? 'Free' : `$25`}
                  </Text>
                </View>
                <Text className="text-white text-sm font-bold mt-0.5" numberOfLines={1}>{item.title}</Text>
              </View>
              <View className="flex-row items-center">
                <MaterialCommunityIcons name="calendar" size={11} color="#9CA3AF" />
                <Text className="text-gray-400 text-[10px] ml-1">{item.date}</Text>
                <MaterialCommunityIcons name="map-marker" size={11} color="#9CA3AF" style={{ marginLeft: 8 }} />
                <Text className="text-gray-400 text-[10px] ml-1" numberOfLines={1}>{item.location.split(',')[0]}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Attendees */}
      <View className="px-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-bold text-white">Recent Attendees</Text>
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={() => router.push('/attendee-management')}
              className="flex-row items-center bg-[#6366F1]/10 border border-[#6366F1]/20 px-3 py-1.5 rounded-lg mr-2"
            >
              <MaterialCommunityIcons name="account-cog-outline" size={14} color="#6366F1" />
              <Text className="text-[#6366F1] text-xs font-semibold ml-1.5">Manage</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center bg-[#16161A] border border-gray-800 px-3 py-1.5 rounded-lg">
              <MaterialCommunityIcons name="download" size={14} color="white" />
              <Text className="text-white text-xs font-semibold ml-1.5">Export</Text>
            </TouchableOpacity>
          </View>
        </View>

        {ORGANIZER_STATS.recentAttendees.map((attendee) => (
          <View key={attendee.id} className="flex-row bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-3 items-center justify-between">
            <View className="flex-row items-center">
              <Image source={{ uri: attendee.avatar }} className="w-10 h-10 rounded-full" />
              <View className="ml-3">
                <Text className="text-white text-sm font-bold">{attendee.name}</Text>
                <Text className="text-gray-500 text-[10px] mt-0.5">{attendee.date}</Text>
              </View>
            </View>
            <View className={`px-2.5 py-1 rounded ${attendee.status === 'Confirmed' ? 'bg-[#212701]' : 'bg-[#FEF3C7]'
              }`}>
              <Text className={`text-[10px] font-bold ${attendee.status === 'Confirmed' ? 'text-[#10B981]' : 'text-[#D97706]'
                }`}>
                {attendee.status}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
