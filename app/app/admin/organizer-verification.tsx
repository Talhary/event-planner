import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function VerificationCenterScreen() {
  const router = useRouter();
  const [applications, setApplications] = useState([
    {
      id: 'v1',
      name: 'Sofia Rivera',
      email: 'sofia@events.com',
      document: 'Business_License_SofiaEvents.pdf',
      type: 'Organizer Registration',
      date: 'Joined 1d ago',
    },
    {
      id: 'v2',
      name: 'TechFuture Group',
      email: 'corporate@techfuture.org',
      document: 'Certificate_of_Incorporation.pdf',
      type: 'Business Verification',
      date: 'Joined 2d ago',
    },
  ]);

  const handleAction = (id: string, name: string, approve: boolean) => {
    Alert.alert(
      approve ? 'Approve Verification' : 'Reject Verification',
      `Are you sure you want to ${approve ? 'approve' : 'reject'} ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: approve ? 'Approve' : 'Reject',
          style: approve ? 'default' : 'destructive',
          onPress: () => {
            setApplications((prev) => prev.filter((app) => app.id !== id));
            Alert.alert(
              approve ? 'Verified' : 'Rejected',
              `${name} has been ${approve ? 'verified as Organizer' : 'rejected'}.`
            );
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
          <Text className="text-xl font-bold text-white">Organizer Verification</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Review credentials & licenses</Text>
        </View>
      </View>

      {/* Applications List */}
      <View className="px-4">
        {applications.length === 0 ? (
          <View className="items-center rounded-2xl border border-gray-800 bg-[#16161A] py-12">
            <MaterialCommunityIcons name="shield-check-outline" size={36} color="#10B981" />
            <Text className="mt-3 text-sm font-bold text-white">All caught up!</Text>
            <Text className="mt-1 text-xs text-gray-500">No pending verification requests.</Text>
          </View>
        ) : (
          applications.map((app) => (
            <View key={app.id} className="mb-4 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
              <View className="mb-2.5 flex-row items-center justify-between">
                <Text className="text-sm font-bold text-white">{app.name}</Text>
                <Text className="text-[10px] text-gray-500">{app.date}</Text>
              </View>

              <Text className="mb-2 text-xs text-gray-400">Email: {app.email}</Text>
              <Text className="mb-4 text-xs text-gray-400">Type: {app.type}</Text>

              {/* Document attachment block */}
              <View className="mb-4 flex-row items-center justify-between rounded-xl border border-gray-800 bg-[#1E1E24] p-3">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons name="file-pdf-box" size={22} color="#EF4444" />
                  <Text className="ml-2 text-xs font-medium text-gray-300" numberOfLines={1}>
                    {app.document}
                  </Text>
                </View>
                <TouchableOpacity className="rounded border border-gray-800 bg-[#16161A] px-2.5 py-1">
                  <Text className="text-[10px] font-bold text-gray-400">View</Text>
                </TouchableOpacity>
              </View>

              {/* Action buttons */}
              <View className="flex-row justify-end space-x-2 border-t border-gray-800/60 pt-3">
                <TouchableOpacity
                  onPress={() => handleAction(app.id, app.name, false)}
                  className="mr-2 rounded-lg bg-red-500/10 px-4 py-2">
                  <Text className="text-xs font-bold text-red-500">Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleAction(app.id, app.name, true)}
                  className="rounded-lg bg-[#10B981] px-4 py-2">
                  <Text className="text-xs font-bold text-white">Verify & Approve</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
