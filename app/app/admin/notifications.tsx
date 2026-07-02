import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, TextInput, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function BroadcastNotificationScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState<'All' | 'Attendee' | 'Organizer'>('All');

  const handleBroadcast = () => {
    if (!title || !message) {
      Alert.alert('Error', 'Please enter a title and message.');
      return;
    }
    Alert.alert(
      'System Alert Broadcasted',
      `Your push notification has been sent out to all target users in category: ${targetRole}.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setTitle('');
            setMessage('');
            router.back();
          },
        },
      ]
    );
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
          <Text className="text-xl font-bold text-white">Broadcaster Panel</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Send global push notifications</Text>
        </View>
      </View>

      {/* Target Selector */}
      <View className="mb-6 px-4">
        <Text className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
          Target Audience
        </Text>
        <View className="flex-row justify-between space-x-2">
          {(['All', 'Attendee', 'Organizer'] as const).map((role) => (
            <TouchableOpacity
              key={role}
              onPress={() => setTargetRole(role)}
              className={`flex-grow items-center rounded-xl border py-3 ${
                targetRole === role
                  ? 'border-[#6366F1] bg-[#6366F1]'
                  : 'border-gray-800 bg-[#16161A]'
              } mr-1`}>
              <Text
                className={`text-xs font-bold ${targetRole === role ? 'text-white' : 'text-gray-400'}`}>
                {role}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Form Details */}
      <View className="space-y-4 px-4">
        <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          Notification Details
        </Text>

        <TextInput
          placeholder="Notification Title (e.g. Scheduled Maintenance)"
          placeholderTextColor="#4B5563"
          value={title}
          onChangeText={setTitle}
          className="mb-3 rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3 text-sm text-white"
        />

        <TextInput
          placeholder="Type the message body details here..."
          placeholderTextColor="#4B5563"
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={5}
          className="textAlignVertical mb-6 h-32 rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3 text-sm text-white"
          style={{ textAlignVertical: 'top' }}
        />

        <TouchableOpacity
          onPress={handleBroadcast}
          className="items-center rounded-xl bg-[#6366F1] py-4 shadow-lg shadow-[#6366F1]/30">
          <View className="flex-row items-center">
            <MaterialCommunityIcons name="send" size={18} color="white" className="mr-2" />
            <Text className="ml-2 text-base font-bold text-white">Broadcast Push Notification</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
