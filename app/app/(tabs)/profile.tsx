import React, { useEffect } from 'react';
import { ScrollView, View, Image, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter, Redirect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { USER_PROFILE, EVENTS, ORGANIZER_STATS } from 'libs/mock-db';
import { useAuth } from '../../libs/auth-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();

  if (!user) {
    return <Redirect href="/auth" />;
  }

  const profileEvents = EVENTS.filter(e => e.id === 'neon-nights' || e.id === 'future-work');

  const displayAvatar = user.avatar || USER_PROFILE.avatar;
  const displayName = user.name || USER_PROFILE.name;
  const displayEmail = user.email || USER_PROFILE.email;

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-6">
        <Text className="text-2xl font-bold text-white">Profile</Text>
        <View className="flex-row space-x-2">
          {user.role === 'Admin' && (
            <TouchableOpacity 
              onPress={() => router.push('/admin-panel')}
              className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-2"
            >
              <MaterialCommunityIcons name="shield-account" size={20} color="#6366F1" />
            </TouchableOpacity>
          )}
          {user.role === 'Organizer' && (
            <TouchableOpacity 
              onPress={() => router.push('/organizer-dashboard')}
              className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-2"
            >
              <MaterialCommunityIcons name="store" size={20} color="#10B981" />
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            onPress={() => router.push('/settings')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center"
          >
            <MaterialCommunityIcons name="cog" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* User Info Card */}
      <View className="items-center px-4 mb-6">
        <View className="relative mb-4">
          <Image 
            source={{ uri: displayAvatar }} 
            className="w-24 h-24 rounded-full border border-gray-800"
          />
          <TouchableOpacity className="absolute bottom-0 right-0 w-8 h-8 bg-[#6366F1] rounded-full items-center justify-center border-2 border-[#0F0F12]">
            <MaterialCommunityIcons name="camera" size={16} color="white" />
          </TouchableOpacity>
        </View>

        <Text className="text-xl font-bold text-white mb-1">{displayName}</Text>
        
        <View className="flex-row items-center mb-1">
          <MaterialCommunityIcons name="map-marker" size={14} color="#9CA3AF" />
          <Text className="text-gray-400 text-xs ml-1 font-medium">{USER_PROFILE.city}</Text>
        </View>

        <View className="bg-[#1E1E24] px-3 py-1 rounded-full mb-3 flex-row items-center">
          <MaterialCommunityIcons name={user.role === 'Admin' ? 'shield-account' : user.role === 'Organizer' ? 'store' : 'account'} size={12} color="#9CA3AF" />
          <Text className="text-gray-300 text-[10px] ml-1 font-bold">{user.role}</Text>
        </View>

        <Text className="text-gray-400 text-sm text-center px-6 leading-5">
          {USER_PROFILE.bio}
        </Text>
      </View>

      {/* Stats Section */}
      <View className="flex-row justify-around border-t border-b border-gray-800/60 py-4 mb-6 mx-4">
        <View className="items-center">
          <Text className="text-white text-lg font-bold">{USER_PROFILE.stats.eventsCount}</Text>
          <Text className="text-gray-500 text-xs font-semibold mt-0.5">Events</Text>
        </View>
        <TouchableOpacity 
          onPress={() => router.push(user.role === 'Organizer' ? '/organizer-dashboard' : '/settings')}
          className="items-center"
        >
          <Text className="text-white text-lg font-bold">
            {user.role === 'Organizer' ? ORGANIZER_STATS.totalEvents : USER_PROFILE.stats.organizedCount}
          </Text>
          <Text className="text-gray-500 text-xs font-semibold mt-0.5">Organized</Text>
        </TouchableOpacity>
        <View className="items-center">
          <Text className="text-white text-lg font-bold">{USER_PROFILE.stats.followingCount}</Text>
          <Text className="text-gray-500 text-xs font-semibold mt-0.5">Following</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="flex-row px-4 space-x-4 mb-6">
        <TouchableOpacity 
          onPress={() => router.push('/settings')}
          className="flex-1 bg-[#6366F1] py-3.5 rounded-xl items-center"
        >
          <Text className="text-white text-sm font-semibold">Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className="flex-1 bg-[#16161A] border border-gray-800 py-3.5 rounded-xl items-center ml-4"
        >
          <Text className="text-white text-sm font-semibold">Share Profile</Text>
        </TouchableOpacity>
      </View>


      {/* Interests Section */}
      <View className="px-4 mb-8">
        <Text className="text-sm font-bold text-gray-400 mb-3">Interests</Text>
        <View className="flex-row flex-wrap gap-2">
          {USER_PROFILE.interests.map((interest) => (
            <View 
              key={interest}
              className="bg-[#1E1E24] border border-gray-800/80 px-4 py-2 rounded-full"
            >
              <Text className="text-white text-xs font-semibold">{interest}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Upcoming Events Section */}
      <View className="px-4 mb-16">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-bold text-white">Upcoming Events</Text>
          <TouchableOpacity onPress={() => router.push('/my-events')}>
            <Text className="text-[#6366F1] text-xs font-semibold">See all</Text>
          </TouchableOpacity>
        </View>

        {profileEvents.map((item) => (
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
                  <Text className={`text-[10px] font-bold ${item.price === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                    {item.price === 0 ? 'Free' : `$${item.price}`}
                  </Text>
                </View>
                <Text className="text-white text-sm font-bold mt-0.5" numberOfLines={1}>{item.title}</Text>
              </View>
              <View className="flex-row items-center">
                <MaterialCommunityIcons name="calendar" size={11} color="#9CA3AF" />
                <Text className="text-gray-400 text-[10px] ml-1">{item.date}</Text>
                <MaterialCommunityIcons name="map-marker" size={11} color="#9CA3AF" className="ml-3" style={{ marginLeft: 8 }} />
                <Text className="text-gray-400 text-[10px] ml-1" numberOfLines={1}>{item.location.split(',')[0]}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
