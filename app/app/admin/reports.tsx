import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ReportsFlagsScreen() {
  const router = useRouter();
  const [reports, setReports] = useState([
    {
      id: 'rep1',
      type: 'Event Content',
      target: 'Neon Nights Festival',
      reason: 'Inappropriate cover image metadata.',
      reportedBy: 'Alex Johnson',
      date: '2 hours ago'
    },
    {
      id: 'rep2',
      type: 'Inappropriate Review',
      target: 'Mia Chen\'s comment',
      reason: 'Spam links and advertising.',
      reportedBy: 'Luca Rossi',
      date: '5 hours ago'
    }
  ]);

  const handleResolve = (id: string, action: string) => {
    Alert.alert('Flag Resolved', `Flag resolved via action: ${action}`);
    setReports(prev => prev.filter(r => r.id !== id));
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
          <Text className="text-xl font-bold text-white">Reports & Flags</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Moderate flagged reviews & content</Text>
        </View>
      </View>

      {/* Reports list */}
      <View className="px-4">
        {reports.length === 0 ? (
          <View className="py-12 items-center bg-[#16161A] border border-gray-800 rounded-2xl">
            <MaterialCommunityIcons name="check-circle-outline" size={36} color="#10B981" />
            <Text className="text-white text-sm font-bold mt-3">All flags resolved</Text>
            <Text className="text-gray-500 text-xs mt-1">No reported content to review.</Text>
          </View>
        ) : (
          reports.map((report) => (
            <View key={report.id} className="bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-4">
              <View className="flex-row justify-between items-center mb-2.5">
                <View className="bg-red-500/10 px-2.5 py-1 rounded">
                  <Text className="text-red-500 text-[10px] font-bold">{report.type}</Text>
                </View>
                <Text className="text-gray-500 text-[10px]">{report.date}</Text>
              </View>

              <Text className="text-white text-sm font-bold mb-1">Target: {report.target}</Text>
              <Text className="text-gray-400 text-xs mb-3">Reason: {report.reason}</Text>

              <View className="flex-row justify-between items-center border-t border-gray-800/60 pt-3">
                <Text className="text-gray-500 text-[10px]">Reported by: {report.reportedBy}</Text>
                
                <View className="flex-row space-x-2">
                  <TouchableOpacity
                    onPress={() => handleResolve(report.id, 'Dismissed')}
                    className="bg-[#1E1E24] px-3 py-1.5 rounded-lg border border-gray-800 mr-2"
                  >
                    <Text className="text-gray-300 text-[10px] font-bold">Dismiss</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleResolve(report.id, 'Content Removed')}
                    className="bg-red-500 px-3 py-1.5 rounded-lg"
                  >
                    <Text className="text-white text-[10px] font-bold">Delete Content</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
