import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NOTIFICATIONS as INITIAL_NOTIFICATIONS } from 'libs/mock-db';

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  const handleNotificationPress = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const getIcon = (type: (typeof notifications)[0]['type']) => {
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
      <View className="mb-6 flex-row items-center justify-between px-4">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-3 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-white">Notifications</Text>
        </View>

        <TouchableOpacity
          onPress={handleMarkAllRead}
          className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
          <MaterialCommunityIcons name="check-all" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Sub-header */}
      <View className="mb-4 flex-row items-center justify-between px-4">
        <View className="flex-row items-center">
          {unreadCount > 0 && <View className="mr-2 h-2.5 w-2.5 rounded-full bg-[#6366F1]" />}
          <Text className="text-xs font-semibold text-gray-400">{unreadCount} unread</Text>
        </View>
        <TouchableOpacity onPress={handleMarkAllRead}>
          <Text className="text-xs font-semibold text-[#6366F1]">Mark all read</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}>
        {notifications.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => handleNotificationPress(item.id)}
            className={`mb-3 flex-row rounded-2xl border p-4 ${
              item.unread ? 'border-gray-800 bg-[#16161A]' : 'border-transparent bg-[#121216]/50'
            }`}>
            {/* Left Icon block */}
            <View
              className={`mr-3.5 h-11 w-11 items-center justify-center rounded-full ${
                item.unread ? 'bg-[#1E1E24]' : 'bg-[#16161A]'
              }`}>
              <MaterialCommunityIcons name={getIcon(item.type) as any} size={22} color="#9CA3AF" />
            </View>

            {/* Notification content */}
            <View className="flex-1 justify-center pr-3">
              <View className="flex-row items-start justify-between">
                <Text className="flex-1 pr-2 text-sm font-bold text-white">{item.title}</Text>
                <Text className="mt-0.5 text-[10px] text-gray-500">{item.time}</Text>
              </View>
              <Text className="mt-1 text-xs leading-5 text-gray-400" numberOfLines={2}>
                {item.message}
              </Text>
            </View>

            {/* Unread dot overlay */}
            {item.unread && (
              <View className="items-center justify-center">
                <View className="h-2 w-2 rounded-full bg-[#6366F1]" />
              </View>
            )}
          </TouchableOpacity>
        ))}

        {notifications.length === 0 && (
          <View className="items-center justify-center py-20">
            <MaterialCommunityIcons name="bell-off-outline" size={48} color="#4B5563" />
            <Text className="mt-4 text-sm font-semibold text-gray-400">No notifications yet</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
