import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TICKETS } from 'libs/mock-db';

export default function TicketsScreen() {
  const [activeTab, setActiveTab] = useState<'active' | 'used' | 'cancelled'>('active');

  const filteredTickets = TICKETS.filter(ticket => {
    if (activeTab === 'active') return ticket.status === 'active';
    if (activeTab === 'used') return ticket.status === 'used';
    return ticket.status === 'cancelled';
  });

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header */}
      <View className="px-4 mb-4">
        <Text className="text-2xl font-bold text-white">My Tickets</Text>
      </View>

      {/* Segmented Control */}
      <View className="mx-4 mb-6 bg-[#16161A] border border-gray-800 p-1 rounded-xl flex-row">
        {(['active', 'used', 'cancelled'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg items-center ${isActive ? 'bg-[#6366F1]' : ''}`}
            >
              <Text className={`text-xs font-bold capitalize ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tickets list */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {filteredTickets.map((ticket) => (
          <View key={ticket.id} className="bg-[#16161A] border border-gray-800 rounded-2xl mb-5 overflow-hidden">
            {/* Upper part of ticket */}
            <View className="p-5">
              <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-3">
                  <Text className="text-white text-base font-bold mb-1">{ticket.event.title}</Text>

                  <View className="flex-row items-center mb-1 mt-2">
                    <MaterialCommunityIcons name="calendar" size={13} color="#9CA3AF" />
                    <Text className="text-gray-400 text-xs ml-1.5">{ticket.event.date} · {ticket.event.time.split(' - ')[0]}</Text>
                  </View>

                  <View className="flex-row items-center mt-0.5">
                    <MaterialCommunityIcons name="map-marker" size={13} color="#9CA3AF" />
                    <Text className="text-gray-400 text-xs ml-1.5" numberOfLines={1}>{ticket.event.location}</Text>
                  </View>
                </View>

                <View className={`px-2.5 py-1 rounded ${ticket.status === 'active' ? 'bg-[#212701]' : 'bg-gray-800'}`}>
                  <Text className={`text-[10px] font-bold uppercase ${ticket.status === 'active' ? 'text-[#10B981]' : 'text-gray-400'}`}>
                    {ticket.status}
                  </Text>
                </View>
              </View>
            </View>

            {/* Dotted Divider line */}
            <View className="flex-row items-center justify-between px-3">
              <View className="w-5 h-5 bg-[#0F0F12] rounded-full -ml-6 border border-gray-800" />
              <View className="flex-1 border-t border-dashed border-gray-700 mx-2" />
              <View className="w-5 h-5 bg-[#0F0F12] rounded-full -mr-6 border border-gray-800" />
            </View>

            {/* Lower part of ticket (Barcode & Actions) */}
            <View className="p-5 flex-row items-center justify-between bg-[#1A1A20]">
              <View className="flex-row items-center flex-1 mr-4">
                {/* QR Code Graphic block */}
                <View className="w-14 h-14 bg-white rounded-lg p-1.5 items-center justify-center mr-3">
                  <MaterialCommunityIcons name="qrcode" size={44} color="black" />
                </View>
                <View>
                  <Text className="text-gray-500 text-[10px] uppercase font-bold">Ticket number</Text>
                  <Text className="text-white text-sm font-bold mt-0.5">{ticket.ticketNumber}</Text>
                </View>
              </View>

              <View className="flex-row space-x-2">
                <TouchableOpacity className="flex-row items-center bg-[#25252E] px-3 py-1.5 rounded-lg border border-gray-800 mr-2">
                  <MaterialCommunityIcons name="download" size={14} color="white" />
                  <Text className="text-white text-xs font-semibold ml-1">Save</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-row items-center bg-[#25252E] px-3 py-1.5 rounded-lg border border-gray-800">
                  <MaterialCommunityIcons name="share-variant" size={14} color="white" />
                  <Text className="text-white text-xs font-semibold ml-1">Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {filteredTickets.length === 0 && (
          <View className="items-center justify-center py-20">
            <MaterialCommunityIcons name="ticket-percent-outline" size={48} color="#4B5563" />
            <Text className="text-gray-400 text-sm font-semibold mt-4">No tickets found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
