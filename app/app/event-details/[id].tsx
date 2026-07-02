import React, { useState } from 'react';
import { ScrollView, View, Image, TouchableOpacity, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EVENTS } from 'libs/mock-db';

const { width } = Dimensions.get('window');

export default function EventDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  // Find the event or fallback to the first event (Neon Nights)
  const event = EVENTS.find((e) => e.id === id) || EVENTS[0];

  return (
    <View className="flex-1 bg-[#0F0F12]">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Image Section */}
        <View className="relative">
          <Image source={{ uri: event.image }} className="h-72 w-full" />

          {/* Header Action Buttons (Floating) */}
          <View className="absolute left-4 right-4 top-12 flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => router.back()}
              className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#0F0F12]/60">
              <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
            </TouchableOpacity>

            <View className="flex-row space-x-2">
              <TouchableOpacity
                onPress={() => setIsFavorite(!isFavorite)}
                className="mr-2 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#0F0F12]/60">
                <MaterialCommunityIcons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isFavorite ? '#EF4444' : 'white'}
                />
              </TouchableOpacity>
              <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#0F0F12]/60">
                <MaterialCommunityIcons name="share-variant" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Category & Price overlay on image bottom */}
          <View className="absolute bottom-4 left-4 right-4 flex-row items-center justify-between">
            <View className="rounded-full bg-[#6366F1] px-3 py-1">
              <Text className="text-xs font-bold text-white">{event.category}</Text>
            </View>
            <View
              className={`rounded-full px-3 py-1 ${event.price === 0 ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`}>
              <Text className="text-xs font-bold text-white">
                {event.price === 0 ? 'Free' : `$${event.price}`}
              </Text>
            </View>
          </View>
        </View>

        {/* Event Content Details */}
        <View className="px-4 pt-5">
          <Text className="mb-2 text-2xl font-bold text-white">{event.title}</Text>

          {/* Rating */}
          <View className="mb-6 flex-row items-center">
            <View className="mr-1 flex-row">
              {[1, 2, 3, 4, 5].map((s) => (
                <MaterialCommunityIcons key={s} name="star" size={14} color="#F59E0B" />
              ))}
            </View>
            <Text className="text-xs font-medium text-gray-400">
              {event.rating || 4.8} ({event.reviewsCount || 214} reviews)
            </Text>
          </View>

          {/* Details list */}
          <View className="mb-6 space-y-4">
            <View className="mb-3 flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#16161A]">
                <MaterialCommunityIcons name="calendar" size={20} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-sm font-semibold text-white">{event.date}, 2025</Text>
              </View>
            </View>

            <View className="mb-3 flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#16161A]">
                <MaterialCommunityIcons name="clock-outline" size={20} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-sm font-semibold text-white">{event.time}</Text>
              </View>
            </View>

            <View className="mb-3 flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#16161A]">
                <MaterialCommunityIcons name="map-marker-outline" size={20} color="#9CA3AF" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-white" numberOfLines={1}>
                  {event.location}
                </Text>
              </View>
            </View>

            <View className="mb-3 flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#16161A]">
                <MaterialCommunityIcons name="account-group-outline" size={20} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-sm font-semibold text-white">
                  {event.attendeesCount} attending{' '}
                  {event.seatsLeft ? `· ${event.seatsLeft} seats left` : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Organizer Card */}
          <View className="mb-6 flex-row items-center justify-between rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View className="mr-3 flex-1 flex-row items-center">
              <Image source={{ uri: event.organizer.avatar }} className="h-11 w-11 rounded-full" />
              <View className="ml-3 flex-1">
                <Text className="text-[10px] font-bold uppercase text-gray-500">
                  {event.organizer.role}
                </Text>
                <Text className="mt-0.5 text-sm font-bold text-white" numberOfLines={1}>
                  {event.organizer.name}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setIsFollowing(!isFollowing)}
              className={`rounded-lg border px-4 py-1.5 ${isFollowing ? 'border-gray-600 bg-gray-800' : 'border-[#6366F1]'}`}>
              <Text className="text-xs font-bold text-white">
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* About Section */}
          <View className="mb-6">
            <Text className="mb-2.5 text-base font-bold text-white">About</Text>
            <Text className="text-sm leading-6 text-gray-400">{event.description}</Text>
          </View>

          {/* Location Section */}
          <View className="mb-6">
            <Text className="mb-3 text-base font-bold text-white">Location</Text>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=60',
              }}
              className="mb-2 h-40 w-full rounded-2xl border border-gray-800"
            />
            <TouchableOpacity className="mt-2 flex-row items-center">
              <MaterialCommunityIcons name="navigation" size={14} color="#6366F1" />
              <Text className="ml-1.5 text-xs font-semibold text-[#6366F1]">
                Get directions · 1.2 mi away
              </Text>
            </TouchableOpacity>
          </View>

          {/* Reviews Section */}
          {event.reviews && event.reviews.length > 0 && (
            <View className="mb-6">
              <View className="mb-4 flex-row items-center justify-between">
                <Text className="text-base font-bold text-white">Reviews</Text>
                <TouchableOpacity>
                  <Text className="text-xs font-semibold text-[#6366F1]">See all</Text>
                </TouchableOpacity>
              </View>

              {event.reviews.map((review) => (
                <View
                  key={review.id}
                  className="mb-3 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
                  <View className="mb-2 flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Image source={{ uri: review.avatar }} className="h-8 w-8 rounded-full" />
                      <View className="ml-2.5">
                        <Text className="text-xs font-bold text-white">{review.name}</Text>
                        <View className="mt-0.5 flex-row">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <MaterialCommunityIcons
                              key={star}
                              name="star"
                              size={10}
                              color={star <= review.rating ? '#F59E0B' : '#4B5563'}
                            />
                          ))}
                        </View>
                      </View>
                    </View>
                    <Text className="text-[10px] text-gray-500">{review.date}</Text>
                  </View>
                  <Text className="text-xs leading-5 text-gray-400">{review.comment}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Footer */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-gray-800/80 bg-[#0F0F12]/90 px-4 py-4">
        <TouchableOpacity
          className="items-center justify-center rounded-xl bg-[#6366F1] py-4"
          onPress={() => router.push('/tickets')}>
          <Text className="text-sm font-extrabold uppercase tracking-wide text-white">
            RSVP — {event.price === 0 ? 'Free' : `$${event.price}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
