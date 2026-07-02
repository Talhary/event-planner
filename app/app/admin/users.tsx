import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Image, TextInput, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ADMIN_STATS } from '../../libs/mock-db';

export default function UserManagementScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([
    ...ADMIN_STATS.recentUsers,
    {
      id: 'u5',
      name: 'Emma Watson',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
      role: 'User',
      date: 'Joined Jun 8',
    },
    {
      id: 'u6',
      name: 'David Beckham',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
      role: 'User',
      date: 'Joined Jun 7',
    },
  ]);

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleUserRole = (id: string, currentRole: string) => {
    const nextRole =
      currentRole === 'User' ? 'Organizer' : currentRole === 'Organizer' ? 'Admin' : 'User';
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          return { ...u, role: nextRole };
        }
        return u;
      })
    );
    Alert.alert('Role Updated', `User role successfully changed to ${nextRole}.`);
  };

  const handleDeactivate = (name: string, id: string) => {
    Alert.alert('Suspend Account', `Are you sure you want to suspend ${name}'s account?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Suspend',
        style: 'destructive',
        onPress: () => {
          setUsers((prev) => prev.filter((u) => u.id !== id));
          Alert.alert('Account Suspended', `Account for ${name} has been suspended.`);
        },
      },
    ]);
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
          <Text className="text-xl font-bold text-white">User Management</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Edit roles, suspend, or manage users</Text>
        </View>
      </View>

      {/* Search Input */}
      <View className="mb-6 px-4">
        <View className="flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-3 py-2.5">
          <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
          <TextInput
            placeholder="Search users by name..."
            placeholderTextColor="#6B7280"
            className="ml-2 flex-1 py-0 text-sm text-white"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Users List */}
      <View className="px-4">
        {filteredUsers.map((user) => (
          <View key={user.id} className="mb-3 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View className="mb-3 flex-row items-center justify-between">
              <View className="mr-2 flex-1 flex-row items-center">
                <Image source={{ uri: user.avatar }} className="h-11 w-11 rounded-full" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-bold text-white">{user.name}</Text>
                  <Text className="mt-0.5 text-[10px] text-gray-500">{user.date}</Text>
                </View>
              </View>

              <View
                className={`rounded px-2.5 py-1 ${
                  user.role === 'Admin'
                    ? 'bg-red-500/10'
                    : user.role === 'Organizer'
                      ? 'bg-[#212701]/20'
                      : 'bg-[#E0E7FF]/10'
                }`}>
                <Text
                  className={`text-[10px] font-bold ${
                    user.role === 'Admin'
                      ? 'text-red-500'
                      : user.role === 'Organizer'
                        ? 'text-[#10B981]'
                        : 'text-[#6366F1]'
                  }`}>
                  {user.role}
                </Text>
              </View>
            </View>

            {/* Quick Actions Footer */}
            <View className="flex-row justify-end space-x-2 border-t border-gray-800/60 pt-3">
              <TouchableOpacity
                onPress={() => toggleUserRole(user.id, user.role)}
                className="mr-2 flex-row items-center rounded-lg border border-gray-800 bg-[#1E1E24] px-3 py-1.5">
                <MaterialCommunityIcons name="shield-edit-outline" size={13} color="#9CA3AF" />
                <Text className="ml-1 text-[10px] font-bold text-gray-300">Change Role</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeactivate(user.name, user.id)}
                className="flex-row items-center rounded-lg bg-red-500/10 px-3 py-1.5">
                <MaterialCommunityIcons name="account-cancel-outline" size={13} color="#EF4444" />
                <Text className="ml-1 text-[10px] font-bold text-red-500">Suspend</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
