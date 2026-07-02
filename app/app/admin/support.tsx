import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, TextInput, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SupportTicketsScreen() {
  const router = useRouter();
  const [activeReply, setActiveReply] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [tickets, setTickets] = useState([
    { id: 't1', user: 'Alex Johnson', role: 'Attendee', subject: 'Refund Request Help', message: 'I purchased tickets for the Neon Nights festival, but the transaction timed out and I was charged twice. Help please!', date: '30m ago', resolved: false },
    { id: 't2', user: 'Sofia Rivera', role: 'Organizer', subject: 'Payout Processing Delay', message: 'My payout request from Tuesday is still pending. Can you check if my bank account details are correct?', date: '3h ago', resolved: false },
    { id: 't3', user: 'Luca Rossi', role: 'Organizer', subject: 'Cover image uploading error', message: 'I cannot upload images larger than 5MB. Is that a hard limit?', date: '1d ago', resolved: true }
  ]);

  const handleSendReply = (id: string, user: string) => {
    if (!replyText) {
      Alert.alert('Error', 'Please write a message to reply.');
      return;
    }
    Alert.alert('Reply Sent', `Your response was sent to ${user}.`);
    setReplyText('');
    setActiveReply(null);
    setTickets(prev => prev.map(t => {
      if (t.id === id) return { ...t, resolved: true };
      return t;
    }));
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
          <Text className="text-xl font-bold text-white">Support Inbox</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Respond to help queries</Text>
        </View>
      </View>

      {/* Tickets List */}
      <View className="px-4">
        {tickets.map((ticket) => (
          <View key={ticket.id} className="bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-4">
            <View className="flex-row justify-between items-center mb-2">
              <View className="flex-row items-center">
                <Text className="text-white text-sm font-bold">{ticket.user}</Text>
                <View className="w-1.5 h-1.5 bg-gray-600 rounded-full mx-2" />
                <Text className="text-gray-500 text-xs">{ticket.role}</Text>
              </View>
              <Text className="text-gray-500 text-[10px]">{ticket.date}</Text>
            </View>

            <Text className="text-white text-xs font-bold mb-1.5">{ticket.subject}</Text>
            <Text className="text-gray-400 text-xs mb-4 leading-4">{ticket.message}</Text>

            {/* Actions footer */}
            <View className="flex-row justify-between items-center border-t border-gray-800/60 pt-3">
              <View className="flex-row items-center">
                <MaterialCommunityIcons 
                  name={ticket.resolved ? 'check-circle' : 'circle-slice-8'} 
                  size={12} 
                  color={ticket.resolved ? '#10B981' : '#F59E0B'} 
                />
                <Text className={`text-[10px] font-bold ml-1 ${ticket.resolved ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                  {ticket.resolved ? 'Resolved' : 'Open Ticket'}
                </Text>
              </View>

              {!ticket.resolved && activeReply !== ticket.id && (
                <TouchableOpacity
                  onPress={() => setActiveReply(ticket.id)}
                  className="bg-[#6366F1] px-4 py-1.5 rounded-lg"
                >
                  <Text className="text-white text-[10px] font-bold">Reply</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Active Reply Drawer */}
            {activeReply === ticket.id && (
              <View className="mt-3 border-t border-gray-800/80 pt-3">
                <TextInput
                  placeholder={`Write reply message to ${ticket.user}...`}
                  placeholderTextColor="#4B5563"
                  value={replyText}
                  onChangeText={setReplyText}
                  multiline
                  numberOfLines={2}
                  className="bg-[#1E1E24] border border-gray-800 rounded-xl px-4 py-2.5 text-white text-sm mb-3 h-16 textAlignVertical"
                  style={{ textAlignVertical: 'top' }}
                />
                <View className="flex-row justify-end space-x-2">
                  <TouchableOpacity
                    onPress={() => {
                      setActiveReply(null);
                      setReplyText('');
                    }}
                    className="bg-[#1E1E24] border border-gray-800 px-4 py-1.5 rounded-lg mr-2"
                  >
                    <Text className="text-gray-300 text-[10px] font-bold">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleSendReply(ticket.id, ticket.user)}
                    className="bg-[#10B981] px-4 py-1.5 rounded-lg"
                  >
                    <Text className="text-white text-[10px] font-bold">Send Reply</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
