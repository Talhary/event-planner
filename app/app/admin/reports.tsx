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
      date: '2 hours ago',
    },
    {
      id: 'rep2',
      type: 'Inappropriate Review',
      target: "Mia Chen's comment",
      reason: 'Spam links and advertising.',
      reportedBy: 'Luca Rossi',
      date: '5 hours ago',
    },
  ]);

  const handleResolve = (id: string, action: string) => {
    Alert.alert('Flag Resolved', `Flag resolved via action: ${action}`);
    setReports((prev) => prev.filter((r) => r.id !== id));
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
          <Text className="text-xl font-bold text-white">Reports & Flags</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Moderate flagged reviews & content</Text>
        </View>
      </View>

      {/* Reports list */}
      <View className="px-4">
        {reports.length === 0 ? (
          <View className="items-center rounded-2xl border border-gray-800 bg-[#16161A] py-12">
            <MaterialCommunityIcons name="check-circle-outline" size={36} color="#10B981" />
            <Text className="mt-3 text-sm font-bold text-white">All flags resolved</Text>
            <Text className="mt-1 text-xs text-gray-500">No reported content to review.</Text>
          </View>
        ) : (
          reports.map((report) => (
            <View
              key={report.id}
              className="mb-4 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
              <View className="mb-2.5 flex-row items-center justify-between">
                <View className="rounded bg-red-500/10 px-2.5 py-1">
                  <Text className="text-[10px] font-bold text-red-500">{report.type}</Text>
                </View>
                <Text className="text-[10px] text-gray-500">{report.date}</Text>
              </View>

              <Text className="mb-1 text-sm font-bold text-white">Target: {report.target}</Text>
              <Text className="mb-3 text-xs text-gray-400">Reason: {report.reason}</Text>

              <View className="flex-row items-center justify-between border-t border-gray-800/60 pt-3">
                <Text className="text-[10px] text-gray-500">Reported by: {report.reportedBy}</Text>

                <View className="flex-row space-x-2">
                  <TouchableOpacity
                    onPress={() => handleResolve(report.id, 'Dismissed')}
                    className="mr-2 rounded-lg border border-gray-800 bg-[#1E1E24] px-3 py-1.5">
                    <Text className="text-[10px] font-bold text-gray-300">Dismiss</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleResolve(report.id, 'Content Removed')}
                    className="rounded-lg bg-red-500 px-3 py-1.5">
                    <Text className="text-[10px] font-bold text-white">Delete Content</Text>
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
