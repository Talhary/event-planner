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
  const event = EVENTS.find(e => e.id === id) || EVENTS[0];

  return (
    <View className="flex-1 bg-[#0F0F12]">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Hero Image Section */}
        <View className="relative">
          <Image source={{ uri: event.image }} className="w-full h-72" />
          
          {/* Header Action Buttons (Floating) */}
          <View className="absolute top-12 left-4 right-4 flex-row justify-between items-center">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="w-10 h-10 bg-[#0F0F12]/60 rounded-full items-center justify-center border border-gray-800"
            >
              <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
            </TouchableOpacity>

            <View className="flex-row space-x-2">
              <TouchableOpacity 
                onPress={() => setIsFavorite(!isFavorite)}
                className="w-10 h-10 bg-[#0F0F12]/60 rounded-full items-center justify-center border border-gray-800 mr-2"
              >
                <MaterialCommunityIcons name={isFavorite ? "heart" : "heart-outline"} size={20} color={isFavorite ? "#EF4444" : "white"} />
              </TouchableOpacity>
              <TouchableOpacity 
                className="w-10 h-10 bg-[#0F0F12]/60 rounded-full items-center justify-center border border-gray-800"
              >
                <MaterialCommunityIcons name="share-variant" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Category & Price overlay on image bottom */}
          <View className="absolute bottom-4 left-4 right-4 flex-row justify-between items-center">
            <View className="bg-[#6366F1] px-3 py-1 rounded-full">
              <Text className="text-white text-xs font-bold">{event.category}</Text>
            </View>
            <View className={`px-3 py-1 rounded-full ${event.price === 0 ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`}>
              <Text className="text-white text-xs font-bold">{event.price === 0 ? 'Free' : `$${event.price}`}</Text>
            </View>
          </View>
        </View>

        {/* Event Content Details */}
        <View className="px-4 pt-5">
          <Text className="text-2xl font-bold text-white mb-2">{event.title}</Text>
          
          {/* Rating */}
          <View className="flex-row items-center mb-6">
            <View className="flex-row mr-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <MaterialCommunityIcons key={s} name="star" size={14} color="#F59E0B" />
              ))}
            </View>
            <Text className="text-gray-400 text-xs font-medium">
              {event.rating || 4.8} ({event.reviewsCount || 214} reviews)
            </Text>
          </View>

          {/* Details list */}
          <View className="space-y-4 mb-6">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-[#16161A] rounded-xl items-center justify-center mr-3 border border-gray-800">
                <MaterialCommunityIcons name="calendar" size={20} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-white text-sm font-semibold">{event.date}, 2025</Text>
              </View>
            </View>

            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-[#16161A] rounded-xl items-center justify-center mr-3 border border-gray-800">
                <MaterialCommunityIcons name="clock-outline" size={20} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-white text-sm font-semibold">{event.time}</Text>
              </View>
            </View>

            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-[#16161A] rounded-xl items-center justify-center mr-3 border border-gray-800">
                <MaterialCommunityIcons name="map-marker-outline" size={20} color="#9CA3AF" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-sm font-semibold" numberOfLines={1}>{event.location}</Text>
              </View>
            </View>

            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-[#16161A] rounded-xl items-center justify-center mr-3 border border-gray-800">
                <MaterialCommunityIcons name="account-group-outline" size={20} color="#9CA3AF" />
              </View>
              <View>
                <Text className="text-white text-sm font-semibold">
                  {event.attendeesCount} attending {event.seatsLeft ? `· ${event.seatsLeft} seats left` : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Organizer Card */}
          <View className="bg-[#16161A] border border-gray-800 rounded-2xl p-4 flex-row items-center justify-between mb-6">
            <View className="flex-row items-center flex-1 mr-3">
              <Image source={{ uri: event.organizer.avatar }} className="w-11 h-11 rounded-full" />
              <View className="ml-3 flex-1">
                <Text className="text-gray-500 text-[10px] font-bold uppercase">{event.organizer.role}</Text>
                <Text className="text-white text-sm font-bold mt-0.5" numberOfLines={1}>{event.organizer.name}</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => setIsFollowing(!isFollowing)}
              className={`px-4 py-1.5 rounded-lg border ${isFollowing ? 'border-gray-600 bg-gray-800' : 'border-[#6366F1]'}`}
            >
              <Text className="text-white text-xs font-bold">{isFollowing ? 'Following' : 'Follow'}</Text>
            </TouchableOpacity>
          </View>

          {/* About Section */}
          <View className="mb-6">
            <Text className="text-base font-bold text-white mb-2.5">About</Text>
            <Text className="text-gray-400 text-sm leading-6">
              {event.description}
            </Text>
          </View>

          {/* Location Section */}
          <View className="mb-6">
            <Text className="text-base font-bold text-white mb-3">Location</Text>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=60' }} 
              className="w-full h-40 rounded-2xl border border-gray-800 mb-2" 
            />
            <TouchableOpacity className="flex-row items-center mt-2">
              <MaterialCommunityIcons name="navigation" size={14} color="#6366F1" />
              <Text className="text-[#6366F1] text-xs font-semibold ml-1.5">Get directions · 1.2 mi away</Text>
            </TouchableOpacity>
          </View>

          {/* Reviews Section */}
          {event.reviews && event.reviews.length > 0 && (
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-base font-bold text-white">Reviews</Text>
                <TouchableOpacity>
                  <Text className="text-[#6366F1] text-xs font-semibold">See all</Text>
                </TouchableOpacity>
              </View>

              {event.reviews.map((review) => (
                <View key={review.id} className="bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-3">
                  <View className="flex-row justify-between items-center mb-2">
                    <View className="flex-row items-center">
                      <Image source={{ uri: review.avatar }} className="w-8 h-8 rounded-full" />
                      <View className="ml-2.5">
                        <Text className="text-white text-xs font-bold">{review.name}</Text>
                        <View className="flex-row mt-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <MaterialCommunityIcons key={star} name="star" size={10} color={star <= review.rating ? "#F59E0B" : "#4B5563"} />
                          ))}
                        </View>
                      </View>
                    </View>
                    <Text className="text-gray-500 text-[10px]">{review.date}</Text>
                  </View>
                  <Text className="text-gray-400 text-xs leading-5">
                    {review.comment}
                  </Text>
                </View>
              ))}
            </View>
          )}

        </View>
      </ScrollView>

      {/* Bottom Sticky Action Footer */}
      <View className="absolute bottom-0 left-0 right-0 bg-[#0F0F12]/90 border-t border-gray-800/80 px-4 py-4">
        <TouchableOpacity 
          className="bg-[#6366F1] py-4 rounded-xl items-center justify-center"
          onPress={() => router.push('/tickets')}
        >
          <Text className="text-white font-extrabold text-sm uppercase tracking-wide">
            RSVP — {event.price === 0 ? 'Free' : `$${event.price}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
