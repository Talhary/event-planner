import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Image, TextInput, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ORGANIZER_STATS } from '../libs/mock-db';

export default function AttendeeManagementScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const [subjectText, setSubjectText] = useState('');
  const [attendees, setAttendees] = useState(ORGANIZER_STATS.recentAttendees);
  const [showBroadcaster, setShowBroadcaster] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [qrCodeInput, setQrCodeInput] = useState('');

  const filteredAttendees = attendees.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBroadcast = () => {
    if (!subjectText || !messageText) {
      Alert.alert('Error', 'Please fill in both subject and message.');
      return;
    }
    Alert.alert(
      'Broadcast Sent',
      `Your message has been queued to send to all ${attendees.length} registered attendees.`
    );
    setSubjectText('');
    setMessageText('');
    setShowBroadcaster(false);
  };

  const handleCheckIn = () => {
    if (!qrCodeInput) {
      Alert.alert('Error', 'Please enter a ticket number to verify.');
      return;
    }

    // Check if ticket format matches some mockup pattern or name
    // Let's simulate verification
    Alert.alert(
      'Check-in Confirmed',
      `Ticket ${qrCodeInput} successfully scanned and checked-in.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setQrCodeInput('');
            setShowCheckIn(false);
          },
        },
      ]
    );
  };

  const toggleCheckInStatus = (id: string) => {
    setAttendees((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const newStatus = a.status === 'Confirmed' ? 'Checked In' : 'Confirmed';
          return { ...a, status: newStatus };
        }
        return a;
      })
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
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/organizer-dashboard')
          }
          className="web-hover-button mr-3 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
          <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-bold text-white">Attendee Management</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Manage and check-in guests</Text>
        </View>
      </View>

      {/* Quick Action Cards */}
      <View className="mb-6 flex-row justify-between space-x-2 px-4">
        <TouchableOpacity
          onPress={() => {
            setShowCheckIn(true);
            setShowBroadcaster(false);
          }}
          className="mr-1 flex-1 items-center rounded-2xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-[#6366F1]/10">
            <MaterialCommunityIcons name="qrcode-scan" size={20} color="#6366F1" />
          </View>
          <Text className="text-xs font-bold text-white">QR Check-In</Text>
          <Text className="mt-1 text-center text-[10px] text-gray-500">Verify ticket passes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setShowBroadcaster(true);
            setShowCheckIn(false);
          }}
          className="flex-1 items-center rounded-2xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-[#10B981]/10">
            <MaterialCommunityIcons name="bullhorn-outline" size={20} color="#10B981" />
          </View>
          <Text className="text-xs font-bold text-white">Broadcast Updates</Text>
          <Text className="mt-1 text-center text-[10px] text-gray-500">
            Email all registered attendees
          </Text>
        </TouchableOpacity>
      </View>

      {/* Simulated Scanner / Input Drawer */}
      {showCheckIn && (
        <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-sm font-bold text-white">Simulate QR Ticket Check-In</Text>
            <TouchableOpacity onPress={() => setShowCheckIn(false)}>
              <MaterialCommunityIcons name="close" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
          <Text className="mb-3 text-xs text-gray-400">
            Enter ticket ID (e.g. #TK-00421) below to verify and check-in the attendee:
          </Text>
          <View className="mb-4 flex-row items-center rounded-xl border border-gray-800 bg-[#1E1E24] px-4 py-2.5">
            <MaterialCommunityIcons
              name="ticket-outline"
              size={18}
              color="#9CA3AF"
              className="mr-3"
            />
            <TextInput
              placeholder="Enter Ticket Number"
              placeholderTextColor="#4B5563"
              value={qrCodeInput}
              onChangeText={setQrCodeInput}
              className="flex-1 text-sm text-white"
              autoCapitalize="characters"
            />
          </View>
          <TouchableOpacity
            onPress={handleCheckIn}
            className="items-center rounded-xl bg-[#6366F1] py-3">
            <Text className="text-sm font-bold text-white">Verify & Check-In</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Broadcast updates drawer */}
      {showBroadcaster && (
        <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-sm font-bold text-white">Broadcast Message to Guests</Text>
            <TouchableOpacity onPress={() => setShowBroadcaster(false)}>
              <MaterialCommunityIcons name="close" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <TextInput
            placeholder="Subject Line"
            placeholderTextColor="#4B5563"
            value={subjectText}
            onChangeText={setSubjectText}
            className="mb-3 rounded-xl border border-gray-800 bg-[#1E1E24] px-4 py-2.5 text-sm text-white"
          />

          <TextInput
            placeholder="Write your email/announcement message here..."
            placeholderTextColor="#4B5563"
            value={messageText}
            onChangeText={setMessageText}
            multiline
            numberOfLines={4}
            className="textAlignVertical mb-4 h-24 rounded-xl border border-gray-800 bg-[#1E1E24] px-4 py-2.5 text-sm text-white"
            style={{ textAlignVertical: 'top' }}
          />

          <TouchableOpacity
            onPress={handleBroadcast}
            className="items-center rounded-xl bg-[#10B981] py-3">
            <Text className="text-sm font-bold text-white">Send Broadcast</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Search & Attendees List */}
      <View className="px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-base font-bold text-white">
            Guest List ({filteredAttendees.length})
          </Text>
        </View>

        <View className="mb-4 flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-3 py-2">
          <MaterialCommunityIcons name="magnify" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Search guests by name..."
            placeholderTextColor="#6B7280"
            className="ml-2 flex-1 py-0 text-sm text-white"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {filteredAttendees.length === 0 ? (
          <View className="items-center rounded-2xl border border-gray-800 bg-[#16161A] py-8">
            <MaterialCommunityIcons name="account-search-outline" size={32} color="#4B5563" />
            <Text className="mt-2 text-xs text-gray-500">No attendees found</Text>
          </View>
        ) : (
          filteredAttendees.map((attendee) => (
            <View
              key={attendee.id}
              className="mb-3 flex-row items-center justify-between rounded-2xl border border-gray-800 bg-[#16161A] p-4">
              <View className="flex-row items-center">
                <Image source={{ uri: attendee.avatar }} className="h-10 w-10 rounded-full" />
                <View className="ml-3">
                  <Text className="text-sm font-bold text-white">{attendee.name}</Text>
                  <Text className="mt-0.5 text-[10px] text-gray-500">{attendee.date}</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => toggleCheckInStatus(attendee.id)}
                className={`flex-row items-center rounded-lg px-3 py-1.5 ${
                  attendee.status === 'Checked In' ? 'bg-[#10B981]/20' : 'bg-[#6366F1]/10'
                }`}>
                <MaterialCommunityIcons
                  name={attendee.status === 'Checked In' ? 'check-circle-outline' : 'clock-outline'}
                  size={12}
                  color={attendee.status === 'Checked In' ? '#10B981' : '#6366F1'}
                  className="mr-1"
                />
                <Text
                  className={`ml-1 text-[10px] font-bold ${
                    attendee.status === 'Checked In' ? 'text-[#10B981]' : 'text-[#6366F1]'
                  }`}>
                  {attendee.status}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
