import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Image, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EVENTS } from '../../libs/mock-db';

export default function EventModerationScreen() {
  const router = useRouter();
  const [pendingEvents, setPendingEvents] = useState([
    {
      id: 'p1',
      title: 'Underground Rock Bash',
      category: 'Music',
      organizer: 'Sofia Rivera Events',
      date: 'Jun 20, 2025',
      price: 15,
      image:
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&auto=format&fit=crop&q=60',
    },
    {
      id: 'p2',
      title: 'Crypto & Web3 Meetup',
      category: 'Technology',
      organizer: 'TechFuture Group',
      date: 'Jun 22, 2025',
      price: 0,
      image:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300&auto=format&fit=crop&q=60',
    },
  ]);

  const handleApprove = (id: string, title: string) => {
    Alert.alert('Approved', `Event "${title}" has been approved and published.`);
    setPendingEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleReject = (id: string, title: string) => {
    Alert.alert('Reject Event', `Are you sure you want to reject "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: () => {
          setPendingEvents((prev) => prev.filter((e) => e.id !== id));
          Alert.alert('Rejected', `Event "${title}" has been rejected.`);
        },
      },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-[#0F0F12] pt-12"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="mb-6 flex-row items-center px-4">
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin-panel'))}
          className="web-hover-button mr-3 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
          <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-bold text-white">Event Moderation</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Approve submissions & handle flags</Text>
        </View>
      </View>

      {/* Stats row */}
      <View className="mb-6 flex-row justify-between space-x-2 px-4">
        <View className="mr-2 flex-1 items-center rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <Text className="text-lg font-bold text-white">{pendingEvents.length}</Text>
          <Text className="mt-0.5 text-[10px] text-gray-500">Pending Approval</Text>
        </View>
        <View className="flex-1 items-center rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <Text className="text-lg font-bold text-[#10B981]">142</Text>
          <Text className="mt-0.5 text-[10px] text-gray-500">Approved This Week</Text>
        </View>
      </View>

      {/* Pending List */}
      <View className="px-4">
        <Text className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">
          Pending Submissions
        </Text>

        {pendingEvents.length === 0 ? (
          <View className="items-center rounded-2xl border border-gray-800 bg-[#16161A] py-12">
            <MaterialCommunityIcons name="check-decagram-outline" size={36} color="#10B981" />
            <Text className="mt-3 text-sm font-bold text-white">All Clear!</Text>
            <Text className="mt-1 text-xs text-gray-500">No pending events for moderation.</Text>
          </View>
        ) : (
          pendingEvents.map((item) => (
            <View
              key={item.id}
              className="mb-4 overflow-hidden rounded-2xl border border-gray-800 bg-[#16161A]">
              <Image source={{ uri: item.image }} className="h-36 w-full" />
              <View className="p-4">
                <View className="mb-1 flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase text-gray-500">
                    {item.category}
                  </Text>
                  <Text className="text-xs font-bold text-[#10B981]">
                    {item.price === 0 ? 'Free' : `$${item.price}`}
                  </Text>
                </View>
                <Text className="mb-2 text-base font-bold text-white">{item.title}</Text>

                <View className="mb-1 flex-row items-center">
                  <MaterialCommunityIcons name="account-outline" size={13} color="#9CA3AF" />
                  <Text className="ml-1.5 text-xs text-gray-400">{item.organizer}</Text>
                </View>
                <View className="mb-4 flex-row items-center">
                  <MaterialCommunityIcons name="calendar-outline" size={13} color="#9CA3AF" />
                  <Text className="ml-1.5 text-xs text-gray-400">{item.date}</Text>
                </View>

                {/* Approve/Reject Buttons */}
                <View className="flex-row justify-end space-x-2 border-t border-gray-800/60 pt-3">
                  <TouchableOpacity
                    onPress={() => handleReject(item.id, item.title)}
                    className="mr-2 rounded-lg bg-red-500/10 px-4 py-2">
                    <Text className="text-xs font-bold text-red-500">Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleApprove(item.id, item.title)}
                    className="rounded-lg bg-[#10B981] px-5 py-2">
                    <Text className="text-xs font-bold text-white">Approve</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
