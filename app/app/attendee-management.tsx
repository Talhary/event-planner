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

  const filteredAttendees = attendees.filter(a =>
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
          }
        }
      ]
    );
  };

  const toggleCheckInStatus = (id: string) => {
    setAttendees(prev => prev.map(a => {
      if (a.id === id) {
        const newStatus = a.status === 'Confirmed' ? 'Checked In' : 'Confirmed';
        return { ...a, status: newStatus };
      }
      return a;
    }));
  };

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="flex-row items-center px-4 mb-6">
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace('/organizer-dashboard')}
          className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-3 web-hover-button"
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-bold text-white">Attendee Management</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Manage and check-in guests</Text>
        </View>
      </View>

      {/* Quick Action Cards */}
      <View className="flex-row px-4 justify-between mb-6 space-x-2">
        <TouchableOpacity
          onPress={() => {
            setShowCheckIn(true);
            setShowBroadcaster(false);
          }}
          className="flex-1 bg-[#16161A] border border-gray-800 p-4 rounded-2xl items-center mr-1"
        >
          <View className="w-10 h-10 bg-[#6366F1]/10 rounded-xl items-center justify-center mb-2">
            <MaterialCommunityIcons name="qrcode-scan" size={20} color="#6366F1" />
          </View>
          <Text className="text-white text-xs font-bold">QR Check-In</Text>
          <Text className="text-gray-500 text-[10px] mt-1 text-center">Verify ticket passes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setShowBroadcaster(true);
            setShowCheckIn(false);
          }}
          className="flex-1 bg-[#16161A] border border-gray-800 p-4 rounded-2xl items-center"
        >
          <View className="w-10 h-10 bg-[#10B981]/10 rounded-xl items-center justify-center mb-2">
            <MaterialCommunityIcons name="bullhorn-outline" size={20} color="#10B981" />
          </View>
          <Text className="text-white text-xs font-bold">Broadcast Updates</Text>
          <Text className="text-gray-500 text-[10px] mt-1 text-center">Email all registered attendees</Text>
        </TouchableOpacity>
      </View>

      {/* Simulated Scanner / Input Drawer */}
      {showCheckIn && (
        <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-5 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-sm font-bold">Simulate QR Ticket Check-In</Text>
            <TouchableOpacity onPress={() => setShowCheckIn(false)}>
              <MaterialCommunityIcons name="close" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
          <Text className="text-gray-400 text-xs mb-3">
            Enter ticket ID (e.g. #TK-00421) below to verify and check-in the attendee:
          </Text>
          <View className="bg-[#1E1E24] border border-gray-800 rounded-xl px-4 py-2.5 flex-row items-center mb-4">
            <MaterialCommunityIcons name="ticket-outline" size={18} color="#9CA3AF" className="mr-3" />
            <TextInput
              placeholder="Enter Ticket Number"
              placeholderTextColor="#4B5563"
              value={qrCodeInput}
              onChangeText={setQrCodeInput}
              className="flex-1 text-white text-sm"
              autoCapitalize="characters"
            />
          </View>
          <TouchableOpacity
            onPress={handleCheckIn}
            className="bg-[#6366F1] py-3 rounded-xl items-center"
          >
            <Text className="text-white font-bold text-sm">Verify & Check-In</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Broadcast updates drawer */}
      {showBroadcaster && (
        <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-5 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-sm font-bold">Broadcast Message to Guests</Text>
            <TouchableOpacity onPress={() => setShowBroadcaster(false)}>
              <MaterialCommunityIcons name="close" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
          
          <TextInput
            placeholder="Subject Line"
            placeholderTextColor="#4B5563"
            value={subjectText}
            onChangeText={setSubjectText}
            className="bg-[#1E1E24] border border-gray-800 rounded-xl px-4 py-2.5 text-white text-sm mb-3"
          />

          <TextInput
            placeholder="Write your email/announcement message here..."
            placeholderTextColor="#4B5563"
            value={messageText}
            onChangeText={setMessageText}
            multiline
            numberOfLines={4}
            className="bg-[#1E1E24] border border-gray-800 rounded-xl px-4 py-2.5 text-white text-sm mb-4 h-24 textAlignVertical"
            style={{ textAlignVertical: 'top' }}
          />

          <TouchableOpacity
            onPress={handleBroadcast}
            className="bg-[#10B981] py-3 rounded-xl items-center"
          >
            <Text className="text-white font-bold text-sm">Send Broadcast</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Search & Attendees List */}
      <View className="px-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-bold text-white">Guest List ({filteredAttendees.length})</Text>
        </View>

        <View className="flex-row items-center bg-[#16161A] px-3 py-2 rounded-xl border border-gray-800 mb-4">
          <MaterialCommunityIcons name="magnify" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Search guests by name..."
            placeholderTextColor="#6B7280"
            className="flex-1 text-white ml-2 py-0 text-sm"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {filteredAttendees.length === 0 ? (
          <View className="py-8 items-center bg-[#16161A] border border-gray-800 rounded-2xl">
            <MaterialCommunityIcons name="account-search-outline" size={32} color="#4B5563" />
            <Text className="text-gray-500 text-xs mt-2">No attendees found</Text>
          </View>
        ) : (
          filteredAttendees.map((attendee) => (
            <View key={attendee.id} className="flex-row bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-3 items-center justify-between">
              <View className="flex-row items-center">
                <Image source={{ uri: attendee.avatar }} className="w-10 h-10 rounded-full" />
                <View className="ml-3">
                  <Text className="text-white text-sm font-bold">{attendee.name}</Text>
                  <Text className="text-gray-500 text-[10px] mt-0.5">{attendee.date}</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => toggleCheckInStatus(attendee.id)}
                className={`px-3 py-1.5 rounded-lg flex-row items-center ${
                  attendee.status === 'Checked In' ? 'bg-[#10B981]/20' : 'bg-[#6366F1]/10'
                }`}
              >
                <MaterialCommunityIcons 
                  name={attendee.status === 'Checked In' ? 'check-circle-outline' : 'clock-outline'} 
                  size={12} 
                  color={attendee.status === 'Checked In' ? '#10B981' : '#6366F1'} 
                  className="mr-1"
                />
                <Text className={`text-[10px] font-bold ml-1 ${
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
