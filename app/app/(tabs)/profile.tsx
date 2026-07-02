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

  const profileEvents = EVENTS.filter((e) => e.id === 'neon-nights' || e.id === 'future-work');

  const displayAvatar = user.avatar || USER_PROFILE.avatar;
  const displayName = user.name || USER_PROFILE.name;
  const displayEmail = user.email || USER_PROFILE.email;

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="mb-6 flex-row items-center justify-between px-4">
        <Text className="text-2xl font-bold text-white">Profile</Text>
        <View className="flex-row space-x-2">
          {user.role === 'Admin' && (
            <TouchableOpacity
              onPress={() => router.push('/admin-panel')}
              className="mr-2 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
              <MaterialCommunityIcons name="shield-account" size={20} color="#6366F1" />
            </TouchableOpacity>
          )}
          {user.role === 'Organizer' && (
            <TouchableOpacity
              onPress={() => router.push('/organizer-dashboard')}
              className="mr-2 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
              <MaterialCommunityIcons name="store" size={20} color="#10B981" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="cog" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* User Info Card */}
      <View className="mb-6 items-center px-4">
        <View className="relative mb-4">
          <Image
            source={{ uri: displayAvatar }}
            className="h-24 w-24 rounded-full border border-gray-800"
          />
          <TouchableOpacity className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full border-2 border-[#0F0F12] bg-[#6366F1]">
            <MaterialCommunityIcons name="camera" size={16} color="white" />
          </TouchableOpacity>
        </View>

        <Text className="mb-1 text-xl font-bold text-white">{displayName}</Text>

        <View className="mb-1 flex-row items-center">
          <MaterialCommunityIcons name="map-marker" size={14} color="#9CA3AF" />
          <Text className="ml-1 text-xs font-medium text-gray-400">{USER_PROFILE.city}</Text>
        </View>

        <View className="mb-3 flex-row items-center rounded-full bg-[#1E1E24] px-3 py-1">
          <MaterialCommunityIcons
            name={
              user.role === 'Admin'
                ? 'shield-account'
                : user.role === 'Organizer'
                  ? 'store'
                  : 'account'
            }
            size={12}
            color="#9CA3AF"
          />
          <Text className="ml-1 text-[10px] font-bold text-gray-300">{user.role}</Text>
        </View>

        <Text className="px-6 text-center text-sm leading-5 text-gray-400">{USER_PROFILE.bio}</Text>
      </View>

      {/* Stats Section */}
      <View className="mx-4 mb-6 flex-row justify-around border-b border-t border-gray-800/60 py-4">
        <View className="items-center">
          <Text className="text-lg font-bold text-white">{USER_PROFILE.stats.eventsCount}</Text>
          <Text className="mt-0.5 text-xs font-semibold text-gray-500">Events</Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            router.push(user.role === 'Organizer' ? '/organizer-dashboard' : '/settings')
          }
          className="items-center">
          <Text className="text-lg font-bold text-white">
            {user.role === 'Organizer'
              ? ORGANIZER_STATS.totalEvents
              : USER_PROFILE.stats.organizedCount}
          </Text>
          <Text className="mt-0.5 text-xs font-semibold text-gray-500">Organized</Text>
        </TouchableOpacity>
        <View className="items-center">
          <Text className="text-lg font-bold text-white">{USER_PROFILE.stats.followingCount}</Text>
          <Text className="mt-0.5 text-xs font-semibold text-gray-500">Following</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="mb-6 flex-row space-x-4 px-4">
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          className="flex-1 items-center rounded-xl bg-[#6366F1] py-3.5">
          <Text className="text-sm font-semibold text-white">Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity className="ml-4 flex-1 items-center rounded-xl border border-gray-800 bg-[#16161A] py-3.5">
          <Text className="text-sm font-semibold text-white">Share Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Interests Section */}
      <View className="mb-8 px-4">
        <Text className="mb-3 text-sm font-bold text-gray-400">Interests</Text>
        <View className="flex-row flex-wrap gap-2">
          {USER_PROFILE.interests.map((interest) => (
            <View
              key={interest}
              className="rounded-full border border-gray-800/80 bg-[#1E1E24] px-4 py-2">
              <Text className="text-xs font-semibold text-white">{interest}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Upcoming Events Section */}
      <View className="mb-16 px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-lg font-bold text-white">Upcoming Events</Text>
          <TouchableOpacity onPress={() => router.push('/my-events')}>
            <Text className="text-xs font-semibold text-[#6366F1]">See all</Text>
          </TouchableOpacity>
        </View>

        {profileEvents.map((item) => (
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
                    className={`text-[10px] font-bold ${item.price === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                    {item.price === 0 ? 'Free' : `$${item.price}`}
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
                  className="ml-3"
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
    </ScrollView>
  );
}
