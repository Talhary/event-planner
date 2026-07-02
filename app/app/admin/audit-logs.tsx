import React from 'react';
import { ScrollView, View, TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AuditLogsScreen() {
  const router = useRouter();

  const logs = [
    {
      id: '1',
      action: 'Approved Event',
      details: 'Underground Rock Bash',
      admin: 'Admin Director',
      date: '10m ago',
      icon: 'check-circle-outline',
      color: '#10B981',
    },
    {
      id: '2',
      action: 'Suspended Account',
      details: 'Marcus Webb (Spamming)',
      admin: 'Admin Director',
      date: '2h ago',
      icon: 'account-cancel-outline',
      color: '#EF4444',
    },
    {
      id: '3',
      action: 'Modified Commission',
      details: 'Fee adjusted from 8% to 10%',
      admin: 'Admin Director',
      date: '1d ago',
      icon: 'cog-outline',
      color: '#6366F1',
    },
    {
      id: '4',
      action: 'Approved Payout',
      details: 'Sofia Rivera ($450.00)',
      admin: 'Admin Director',
      date: '2d ago',
      icon: 'credit-card-outline',
      color: '#10B981',
    },
  ];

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
          <Text className="text-xl font-bold text-white">System Audit Logs</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Global activity & security logs</Text>
        </View>
      </View>

      {/* Logs List */}
      <View className="px-4">
        {logs.map((log) => (
          <View
            key={log.id}
            className="mb-3 flex-row items-start rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View
              style={{ backgroundColor: `${log.color}15` }}
              className="mr-3 mt-0.5 h-9 w-9 items-center justify-center rounded-lg">
              <MaterialCommunityIcons name={log.icon as any} size={18} color={log.color} />
            </View>
            <View className="mr-2 flex-1">
              <Text className="text-sm font-bold text-white">{log.action}</Text>
              <Text className="mt-0.5 text-xs font-medium text-gray-400">{log.details}</Text>
              <Text className="mt-1.5 text-[10px] text-gray-500">By: {log.admin}</Text>
            </View>
            <Text className="text-[10px] font-semibold text-gray-500">{log.date}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
