import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TICKETS } from 'libs/mock-db';

export default function TicketsScreen() {
  const [activeTab, setActiveTab] = useState<'active' | 'used' | 'cancelled'>('active');

  const filteredTickets = TICKETS.filter((ticket) => {
    if (activeTab === 'active') return ticket.status === 'active';
    if (activeTab === 'used') return ticket.status === 'used';
    return ticket.status === 'cancelled';
  });

  return (
    <View className="flex-1 bg-[#0F0F12] pt-12">
      {/* Header */}
      <View className="mb-4 px-4">
        <Text className="text-2xl font-bold text-white">My Tickets</Text>
      </View>

      {/* Segmented Control */}
      <View className="mx-4 mb-6 flex-row rounded-xl border border-gray-800 bg-[#16161A] p-1">
        {(['active', 'used', 'cancelled'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`flex-1 items-center rounded-lg py-2.5 ${isActive ? 'bg-[#6366F1]' : ''}`}>
              <Text
                className={`text-xs font-bold capitalize ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tickets list */}
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}>
        {filteredTickets.map((ticket) => (
          <View
            key={ticket.id}
            className="mb-5 overflow-hidden rounded-2xl border border-gray-800 bg-[#16161A]">
            {/* Upper part of ticket */}
            <View className="p-5">
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="mb-1 text-base font-bold text-white">{ticket.event.title}</Text>

                  <View className="mb-1 mt-2 flex-row items-center">
                    <MaterialCommunityIcons name="calendar" size={13} color="#9CA3AF" />
                    <Text className="ml-1.5 text-xs text-gray-400">
                      {ticket.event.date} · {ticket.event.time.split(' - ')[0]}
                    </Text>
                  </View>

                  <View className="mt-0.5 flex-row items-center">
                    <MaterialCommunityIcons name="map-marker" size={13} color="#9CA3AF" />
                    <Text className="ml-1.5 text-xs text-gray-400" numberOfLines={1}>
                      {ticket.event.location}
                    </Text>
                  </View>
                </View>

                <View
                  className={`rounded px-2.5 py-1 ${ticket.status === 'active' ? 'bg-[#212701]' : 'bg-gray-800'}`}>
                  <Text
                    className={`text-[10px] font-bold uppercase ${ticket.status === 'active' ? 'text-[#10B981]' : 'text-gray-400'}`}>
                    {ticket.status}
                  </Text>
                </View>
              </View>
            </View>

            {/* Dotted Divider line */}
            <View className="flex-row items-center justify-between px-3">
              <View className="-ml-6 h-5 w-5 rounded-full border border-gray-800 bg-[#0F0F12]" />
              <View className="mx-2 flex-1 border-t border-dashed border-gray-700" />
              <View className="-mr-6 h-5 w-5 rounded-full border border-gray-800 bg-[#0F0F12]" />
            </View>

            {/* Lower part of ticket (Barcode & Actions) */}
            <View className="flex-row items-center justify-between bg-[#1A1A20] p-5">
              <View className="mr-4 flex-1 flex-row items-center">
                {/* QR Code Graphic block */}
                <View className="mr-3 h-14 w-14 items-center justify-center rounded-lg bg-white p-1.5">
                  <MaterialCommunityIcons name="qrcode" size={44} color="black" />
                </View>
                <View>
                  <Text className="text-[10px] font-bold uppercase text-gray-500">
                    Ticket number
                  </Text>
                  <Text className="mt-0.5 text-sm font-bold text-white">{ticket.ticketNumber}</Text>
                </View>
              </View>

              <View className="flex-row space-x-2">
                <TouchableOpacity className="mr-2 flex-row items-center rounded-lg border border-gray-800 bg-[#25252E] px-3 py-1.5">
                  <MaterialCommunityIcons name="download" size={14} color="white" />
                  <Text className="ml-1 text-xs font-semibold text-white">Save</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-row items-center rounded-lg border border-gray-800 bg-[#25252E] px-3 py-1.5">
                  <MaterialCommunityIcons name="share-variant" size={14} color="white" />
                  <Text className="ml-1 text-xs font-semibold text-white">Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {filteredTickets.length === 0 && (
          <View className="items-center justify-center py-20">
            <MaterialCommunityIcons name="ticket-percent-outline" size={48} color="#4B5563" />
            <Text className="mt-4 text-sm font-semibold text-gray-400">No tickets found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
