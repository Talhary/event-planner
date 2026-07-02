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
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&auto=format&fit=crop&q=60'
    },
    {
      id: 'p2',
      title: 'Crypto & Web3 Meetup',
      category: 'Technology',
      organizer: 'TechFuture Group',
      date: 'Jun 22, 2025',
      price: 0,
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300&auto=format&fit=crop&q=60'
    }
  ]);

  const handleApprove = (id: string, title: string) => {
    Alert.alert('Approved', `Event "${title}" has been approved and published.`);
    setPendingEvents(prev => prev.filter(e => e.id !== id));
  };

  const handleReject = (id: string, title: string) => {
    Alert.alert(
      'Reject Event',
      `Are you sure you want to reject "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            setPendingEvents(prev => prev.filter(e => e.id !== id));
            Alert.alert('Rejected', `Event "${title}" has been rejected.`);
          }
        }
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="flex-row items-center px-4 mb-6">
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace('/admin-panel')}
          className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-3 web-hover-button"
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-bold text-white">Event Moderation</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Approve submissions & handle flags</Text>
        </View>
      </View>

      {/* Stats row */}
      <View className="flex-row px-4 justify-between mb-6 space-x-2">
        <View className="flex-1 bg-[#16161A] border border-gray-800 p-4 rounded-xl items-center mr-2">
          <Text className="text-white text-lg font-bold">{pendingEvents.length}</Text>
          <Text className="text-gray-500 text-[10px] mt-0.5">Pending Approval</Text>
        </View>
        <View className="flex-1 bg-[#16161A] border border-gray-800 p-4 rounded-xl items-center">
          <Text className="text-[#10B981] text-lg font-bold">142</Text>
          <Text className="text-gray-500 text-[10px] mt-0.5">Approved This Week</Text>
        </View>
      </View>

      {/* Pending List */}
      <View className="px-4">
        <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4">Pending Submissions</Text>
        
        {pendingEvents.length === 0 ? (
          <View className="py-12 items-center bg-[#16161A] border border-gray-800 rounded-2xl">
            <MaterialCommunityIcons name="check-decagram-outline" size={36} color="#10B981" />
            <Text className="text-white text-sm font-bold mt-3">All Clear!</Text>
            <Text className="text-gray-500 text-xs mt-1">No pending events for moderation.</Text>
          </View>
        ) : (
          pendingEvents.map((item) => (
            <View key={item.id} className="bg-[#16161A] border border-gray-800 rounded-2xl overflow-hidden mb-4">
              <Image source={{ uri: item.image }} className="w-full h-36" />
              <View className="p-4">
                <View className="flex-row justify-between items-center mb-1">
                  <Text className="text-gray-500 text-[10px] font-bold uppercase">{item.category}</Text>
                  <Text className="text-[#10B981] text-xs font-bold">{item.price === 0 ? 'Free' : `$${item.price}`}</Text>
                </View>
                <Text className="text-white text-base font-bold mb-2">{item.title}</Text>
                
                <View className="flex-row items-center mb-1">
                  <MaterialCommunityIcons name="account-outline" size={13} color="#9CA3AF" />
                  <Text className="text-gray-400 text-xs ml-1.5">{item.organizer}</Text>
                </View>
                <View className="flex-row items-center mb-4">
                  <MaterialCommunityIcons name="calendar-outline" size={13} color="#9CA3AF" />
                  <Text className="text-gray-400 text-xs ml-1.5">{item.date}</Text>
                </View>

                {/* Approve/Reject Buttons */}
                <View className="flex-row space-x-2 border-t border-gray-800/60 pt-3 justify-end">
                  <TouchableOpacity
                    onPress={() => handleReject(item.id, item.title)}
                    className="bg-red-500/10 px-4 py-2 rounded-lg mr-2"
                  >
                    <Text className="text-red-500 text-xs font-bold">Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleApprove(item.id, item.title)}
                    className="bg-[#10B981] px-5 py-2 rounded-lg"
                  >
                    <Text className="text-white text-xs font-bold">Approve</Text>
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
