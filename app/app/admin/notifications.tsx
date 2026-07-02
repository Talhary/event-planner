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
          <Text className="text-xl font-bold text-white">Broadcaster Panel</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Send global push notifications</Text>
        </View>
      </View>

      {/* Target Selector */}
      <View className="px-4 mb-6">
        <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-3">Target Audience</Text>
        <View className="flex-row justify-between space-x-2">
          {(['All', 'Attendee', 'Organizer'] as const).map((role) => (
            <TouchableOpacity
              key={role}
              onPress={() => setTargetRole(role)}
              className={`flex-grow py-3 rounded-xl items-center border ${
                targetRole === role ? 'bg-[#6366F1] border-[#6366F1]' : 'bg-[#16161A] border-gray-800'
              } mr-1`}
            >
              <Text className={`text-xs font-bold ${targetRole === role ? 'text-white' : 'text-gray-400'}`}>
                {role}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Form Details */}
      <View className="px-4 space-y-4">
        <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Notification Details</Text>
        
        <TextInput
          placeholder="Notification Title (e.g. Scheduled Maintenance)"
          placeholderTextColor="#4B5563"
          value={title}
          onChangeText={setTitle}
          className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 text-white text-sm mb-3"
        />

        <TextInput
          placeholder="Type the message body details here..."
          placeholderTextColor="#4B5563"
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={5}
          className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 text-white text-sm mb-6 h-32 textAlignVertical"
          style={{ textAlignVertical: 'top' }}
        />

        <TouchableOpacity
          onPress={handleBroadcast}
          className="bg-[#6366F1] py-4 rounded-xl items-center shadow-lg shadow-[#6366F1]/30"
        >
          <View className="flex-row items-center">
            <MaterialCommunityIcons name="send" size={18} color="white" className="mr-2" />
            <Text className="text-white font-bold text-base ml-2">Broadcast Push Notification</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
