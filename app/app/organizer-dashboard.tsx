import React from 'react';
import { ScrollView, View, TouchableOpacity, Image, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ORGANIZER_STATS, EVENTS } from 'libs/mock-db';

export default function OrganizerDashboardScreen() {
  const router = useRouter();

  const activeEvents = EVENTS.slice(0, 2);

  return (
    <ScrollView
      className="flex-1 bg-[#0F0F12] pt-12"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="mb-6 flex-row items-center justify-between px-4">
        <View className="flex-row items-center">
          <Text className="text-xl font-bold text-white">Organizer Dashboard</Text>
        </View>
        <View className="flex-row space-x-2">
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="mr-2 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="cog-outline" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/create-event')}
            className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="plus" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Grid */}
      <View className="mb-6 flex-row flex-wrap justify-between gap-3 px-4">
        {/* Total Events */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="calendar" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">
              {ORGANIZER_STATS.totalEventsGrowth}
            </Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ORGANIZER_STATS.totalEvents}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Total Events</Text>
        </View>

        {/* Registrations */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="account-multiple" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">
              {ORGANIZER_STATS.registrationsGrowth}
            </Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">
            {ORGANIZER_STATS.registrations}
          </Text>
          <Text className="mt-0.5 text-xs text-gray-500">Registrations</Text>
        </View>

        {/* Views */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="eye" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">{ORGANIZER_STATS.viewsGrowth}</Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ORGANIZER_STATS.views}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Views</Text>
        </View>

        {/* Revenue */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="currency-usd" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">
              {ORGANIZER_STATS.revenueGrowth}
            </Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ORGANIZER_STATS.revenue}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Revenue</Text>
        </View>
      </View>

      {/* Revenue chart mockup block */}
      <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-5">
        <View className="mb-5 flex-row items-center justify-between">
          <Text className="text-sm font-bold text-white">Revenue This Month</Text>
          <Text className="text-xs font-semibold text-gray-500">Jun 2025</Text>
        </View>

        {/* Simple Bar Chart Mockup */}
        <View className="h-28 flex-row items-end justify-between px-2">
          {[
            { day: 'M', height: 40 },
            { day: 'T', height: 75 },
            { day: 'W', height: 35 },
            { day: 'T', height: 95 },
            { day: 'F', height: 60 },
            { day: 'S', height: 110 },
            { day: 'S', height: 85 },
          ].map((bar, idx) => (
            <View key={idx} className="flex-1 items-center">
              <View className="h-full w-6 justify-end overflow-hidden rounded-md bg-[#25252E]">
                <View
                  style={{ height: bar.height }}
                  className={`w-full rounded-md ${idx === 5 ? 'bg-[#6366F1]' : 'bg-[#6366F1]/40'}`}
                />
              </View>
              <Text className="mt-2 text-[10px] font-bold text-gray-500">{bar.day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Active Events Section */}
      <View className="mb-6 px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-base font-bold text-white">Active Events</Text>
          <TouchableOpacity>
            <Text className="text-xs font-semibold text-[#6366F1]">See all</Text>
          </TouchableOpacity>
        </View>

        {activeEvents.map((item) => (
          <TouchableOpacity
            key={item.id}
            className="mb-3 flex-row rounded-xl border border-gray-800 bg-[#16161A] p-3"
            onPress={() => router.push(`/event-details/${item.id}`)}>
            <Image source={{ uri: item.image }} className="h-16 w-16 rounded-lg" />
            <View className="ml-3 flex-1 justify-between py-0.5">
              <View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase text-gray-500">
                    {item.category}
                  </Text>
                  <Text
                    className={`text-[10px] font-bold ${item.id === 'neon-nights' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                    {item.id === 'neon-nights' ? 'Free' : `$25`}
                  </Text>
                </View>
                <Text className="mt-0.5 text-sm font-bold text-white" numberOfLines={1}>
                  {item.title}
                </Text>
              </View>
              <View className="flex-row items-center">
                <MaterialCommunityIcons name="calendar" size={11} color="#9CA3AF" />
                <Text className="ml-1 text-[10px] text-gray-400">{item.date}</Text>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={11}
                  color="#9CA3AF"
                  style={{ marginLeft: 8 }}
                />
                <Text className="ml-1 text-[10px] text-gray-400" numberOfLines={1}>
                  {item.location.split(',')[0]}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Attendees */}
      <View className="px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-base font-bold text-white">Recent Attendees</Text>
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={() => router.push('/attendee-management')}
              className="mr-2 flex-row items-center rounded-lg border border-[#6366F1]/20 bg-[#6366F1]/10 px-3 py-1.5">
              <MaterialCommunityIcons name="account-cog-outline" size={14} color="#6366F1" />
              <Text className="ml-1.5 text-xs font-semibold text-[#6366F1]">Manage</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center rounded-lg border border-gray-800 bg-[#16161A] px-3 py-1.5">
              <MaterialCommunityIcons name="download" size={14} color="white" />
              <Text className="ml-1.5 text-xs font-semibold text-white">Export</Text>
            </TouchableOpacity>
          </View>
        </View>

        {ORGANIZER_STATS.recentAttendees.map((attendee) => (
          <View
            key={attendee.id}
            className="mb-3 flex-row items-center justify-between rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View className="flex-row items-center">
              <Image source={{ uri: attendee.avatar }} className="h-10 w-10 rounded-full" />
              <View className="ml-3">
                <Text className="text-sm font-bold text-white">{attendee.name}</Text>
                <Text className="mt-0.5 text-[10px] text-gray-500">{attendee.date}</Text>
              </View>
            </View>
            <View
              className={`rounded px-2.5 py-1 ${
                attendee.status === 'Confirmed' ? 'bg-[#212701]' : 'bg-[#FEF3C7]'
              }`}>
              <Text
                className={`text-[10px] font-bold ${
                  attendee.status === 'Confirmed' ? 'text-[#10B981]' : 'text-[#D97706]'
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
