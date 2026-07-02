import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function VerificationCenterScreen() {
  const router = useRouter();
  const [applications, setApplications] = useState([
    { id: 'v1', name: 'Sofia Rivera', email: 'sofia@events.com', document: 'Business_License_SofiaEvents.pdf', type: 'Organizer Registration', date: 'Joined 1d ago' },
    { id: 'v2', name: 'TechFuture Group', email: 'corporate@techfuture.org', document: 'Certificate_of_Incorporation.pdf', type: 'Business Verification', date: 'Joined 2d ago' }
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
            setApplications(prev => prev.filter(app => app.id !== id));
            Alert.alert(
              approve ? 'Verified' : 'Rejected',
              `${name} has been ${approve ? 'verified as Organizer' : 'rejected'}.`
            );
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
          <Text className="text-xl font-bold text-white">Organizer Verification</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Review credentials & licenses</Text>
        </View>
      </View>

      {/* Applications List */}
      <View className="px-4">
        {applications.length === 0 ? (
          <View className="py-12 items-center bg-[#16161A] border border-gray-800 rounded-2xl">
            <MaterialCommunityIcons name="shield-check-outline" size={36} color="#10B981" />
            <Text className="text-white text-sm font-bold mt-3">All caught up!</Text>
            <Text className="text-gray-500 text-xs mt-1">No pending verification requests.</Text>
          </View>
        ) : (
          applications.map((app) => (
            <View key={app.id} className="bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-4">
              <View className="flex-row justify-between items-center mb-2.5">
                <Text className="text-white text-sm font-bold">{app.name}</Text>
                <Text className="text-gray-500 text-[10px]">{app.date}</Text>
              </View>

              <Text className="text-gray-400 text-xs mb-2">Email: {app.email}</Text>
              <Text className="text-gray-400 text-xs mb-4">Type: {app.type}</Text>

              {/* Document attachment block */}
              <View className="bg-[#1E1E24] border border-gray-800 rounded-xl p-3 flex-row items-center justify-between mb-4">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons name="file-pdf-box" size={22} color="#EF4444" />
                  <Text className="text-gray-300 text-xs ml-2 font-medium" numberOfLines={1}>
                    {app.document}
                  </Text>
                </View>
                <TouchableOpacity className="bg-[#16161A] border border-gray-800 px-2.5 py-1 rounded">
                  <Text className="text-gray-400 text-[10px] font-bold">View</Text>
                </TouchableOpacity>
              </View>

              {/* Action buttons */}
              <View className="flex-row justify-end space-x-2 border-t border-gray-800/60 pt-3">
                <TouchableOpacity
                  onPress={() => handleAction(app.id, app.name, false)}
                  className="bg-red-500/10 px-4 py-2 rounded-lg mr-2"
                >
                  <Text className="text-red-500 text-xs font-bold">Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleAction(app.id, app.name, true)}
                  className="bg-[#10B981] px-4 py-2 rounded-lg"
                >
                  <Text className="text-white text-xs font-bold">Verify & Approve</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
