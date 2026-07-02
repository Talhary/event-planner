import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NOTIFICATIONS as INITIAL_NOTIFICATIONS } from 'libs/mock-db';

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  const handleNotificationPress = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, unread: false } : n));
  };

  const getIcon = (type: typeof notifications[0]['type']) => {
    switch (type) {
      case 'alert':
        return 'bell-ring-outline';
      case 'confirm':
        return 'checkbox-marked-circle-outline';
      case 'location':
        return 'near-me';
      case 'friend':
        return 'account-plus-outline';
      case 'update':
        return 'sync';
      case 'cancel':
        return 'close-circle-outline';
      default:
        return 'bell-outline';
    }
  };

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-6">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-3"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-white">Notifications</Text>
        </View>

        <TouchableOpacity 
          onPress={handleMarkAllRead}
          className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center"
        >
          <MaterialCommunityIcons name="check-all" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Sub-header */}
      <View className="flex-row justify-between items-center px-4 mb-4">
        <View className="flex-row items-center">
          {unreadCount > 0 && <View className="w-2.5 h-2.5 bg-[#6366F1] rounded-full mr-2" />}
          <Text className="text-gray-400 text-xs font-semibold">
            {unreadCount} unread
          </Text>
        </View>
        <TouchableOpacity onPress={handleMarkAllRead}>
          <Text className="text-[#6366F1] text-xs font-semibold">Mark all read</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {notifications.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => handleNotificationPress(item.id)}
            className={`flex-row p-4 rounded-2xl mb-3 border ${
              item.unread 
                ? 'bg-[#16161A] border-gray-800' 
                : 'bg-[#121216]/50 border-transparent'
            }`}
          >
            {/* Left Icon block */}
            <View className={`w-11 h-11 rounded-full items-center justify-center mr-3.5 ${
              item.unread ? 'bg-[#1E1E24]' : 'bg-[#16161A]'
            }`}>
              <MaterialCommunityIcons name={getIcon(item.type) as any} size={22} color="#9CA3AF" />
            </View>

            {/* Notification content */}
            <View className="flex-1 justify-center pr-3">
              <View className="flex-row justify-between items-start">
                <Text className="text-white text-sm font-bold flex-1 pr-2">{item.title}</Text>
                <Text className="text-gray-500 text-[10px] mt-0.5">{item.time}</Text>
              </View>
              <Text className="text-gray-400 text-xs mt-1 leading-5" numberOfLines={2}>
                {item.message}
              </Text>
            </View>

            {/* Unread dot overlay */}
            {item.unread && (
              <View className="justify-center items-center">
                <View className="w-2 h-2 bg-[#6366F1] rounded-full" />
              </View>
            )}
          </TouchableOpacity>
        ))}

        {notifications.length === 0 && (
          <View className="items-center justify-center py-20">
            <MaterialCommunityIcons name="bell-off-outline" size={48} color="#4B5563" />
            <Text className="text-gray-400 text-sm font-semibold mt-4">No notifications yet</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
