import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Image, Switch, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { USER_PROFILE } from '../libs/mock-db';
import { useAuth } from '../libs/auth-context';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [darkMode, setDarkMode] = useState(true);

  const handleSignOut = async () => {
    await signOut();
    router.replace('/auth');
  };

  const renderSettingItem = (title: string, sub: string, icon: string, route?: string) => (
    <TouchableOpacity
      onPress={() => route ? router.push(route as any) : {}}
      className="flex-row items-center justify-between py-3 border-b border-gray-800/60"
    >
      <View className="flex-row items-center flex-1 pr-3">
        <View className="w-9 h-9 bg-[#1E1E24] rounded-lg items-center justify-center mr-3">
          <MaterialCommunityIcons name={icon as any} size={18} color="#9CA3AF" />
        </View>
        <View className="flex-1">
          <Text className="text-white text-sm font-semibold">{title}</Text>
          <Text className="text-gray-500 text-xs mt-0.5" numberOfLines={1}>{sub}</Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={16} color="#4B5563" />
    </TouchableOpacity>
  );

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="flex-row items-center px-4 mb-6">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-3"
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-white">Settings</Text>
      </View>

      {/* User profile banner link */}
      <TouchableOpacity
        className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-4 flex-row items-center justify-between mb-6"
      >
        <View className="flex-row items-center flex-1 mr-3">
          <Image source={{ uri: USER_PROFILE.avatar }} className="w-12 h-12 rounded-full border border-gray-800" />
          <View className="ml-3 flex-1">
            <Text className="text-white text-base font-bold">{USER_PROFILE.name}</Text>
            <Text className="text-gray-500 text-xs mt-0.5" numberOfLines={1}>{USER_PROFILE.email}</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={16} color="#4B5563" />
      </TouchableOpacity>

      {/* Account Section */}
      <View className="px-4 mb-6">
        <Text className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Account</Text>
        <View className="bg-[#16161A] border border-gray-800 rounded-2xl px-4 py-1">
          {renderSettingItem('Edit Profile', 'Name, photo, bio', 'account-outline')}
          {renderSettingItem('Password & Security', 'Change password, 2FA', 'lock-outline')}
          {renderSettingItem('Email Preferences', 'Newsletter, alerts', 'email-outline')}
        </View>
      </View>

      {/* App Preferences Section */}
      <View className="px-4 mb-6">
        <Text className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">App Preferences</Text>
        <View className="bg-[#16161A] border border-gray-800 rounded-2xl px-4 py-1">
          {renderSettingItem('Notifications', 'Reminders, new events', 'bell-outline', '/notifications')}
          {renderSettingItem('Location', 'Nearby event radius', 'map-marker-outline')}

          {/* Dark Mode Switch item */}
          <View className="flex-row items-center justify-between py-3 border-b border-gray-800/60">
            <View className="flex-row items-center flex-1 pr-3">
              <View className="w-9 h-9 bg-[#1E1E24] rounded-lg items-center justify-center mr-3">
                <MaterialCommunityIcons name="minus-circle-outline" size={18} color="#9CA3AF" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-sm font-semibold">Dark Mode</Text>
                <Text className="text-gray-500 text-xs mt-0.5">Currently on</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#2D2D35', true: '#6366F1' }}
              thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
            />
          </View>

          {renderSettingItem('Language', 'English (US)', 'earth')}
        </View>
      </View>

      {/* Role-Specific Management Section */}
      {user?.role === 'Admin' && (
        <View className="px-4 mb-6">
          <Text className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Admin Controls</Text>
          <View className="bg-[#16161A] border border-gray-800 rounded-2xl px-4 py-1">
            {renderSettingItem('Admin Panel', 'Global stats & management', 'shield-outline', '/admin-panel')}
            {renderSettingItem('User Management', 'Roles, bans, configuration', 'account-multiple-outline', '/admin/users')}
            {renderSettingItem('Event Moderation', 'Approve/reject submissions', 'calendar-check-outline', '/admin/events')}
            {renderSettingItem('Reports & Flags', 'Review moderation reports', 'flag-outline', '/admin/reports')}
          </View>
        </View>
      )}

      {user?.role === 'Organizer' && (
        <View className="px-4 mb-6">
          <Text className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Organizer Controls</Text>
          <View className="bg-[#16161A] border border-gray-800 rounded-2xl px-4 py-1">
            {renderSettingItem('Organizer Dashboard', 'Manage your events', 'grid', '/organizer-dashboard')}
            {renderSettingItem('Attendee Management', 'Verify and contact guests', 'account-cog-outline', '/attendee-management')}
            {renderSettingItem('Create Event', 'Create a new event listing', 'plus-circle-outline', '/create-event')}
          </View>
        </View>
      )}

      {user?.role === 'Attendee' && (
        <View className="px-4 mb-6">
          <Text className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Organizer Portal</Text>
          <View className="bg-[#16161A] border border-gray-800 rounded-2xl px-4 py-1">
            {renderSettingItem('Apply as Organizer', 'Register to host events', 'briefcase-outline')}
          </View>
        </View>
      )}

      {/* Support Section */}
      <View className="px-4 mb-6">
        <Text className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Support</Text>
        <View className="bg-[#16161A] border border-gray-800 rounded-2xl px-4 py-1">
          {renderSettingItem('Help Center', 'FAQs, contact support', 'help-circle-outline')}
          {renderSettingItem('Report a Problem', 'Send feedback', 'flag-outline')}

          <View className="flex-row items-center justify-between py-3">
            <View className="flex-row items-center flex-1 pr-3">
              <View className="w-9 h-9 bg-[#1E1E24] rounded-lg items-center justify-center mr-3">
                <MaterialCommunityIcons name="information-outline" size={18} color="#9CA3AF" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-sm font-semibold">About</Text>
                <Text className="text-gray-500 text-xs mt-0.5">Version 2.4.1</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Sign Out Button */}
      <TouchableOpacity
        onPress={handleSignOut}
        className="mx-4 border border-red-500/50 py-3.5 rounded-xl flex-row justify-center items-center mt-4"
      >
        <MaterialCommunityIcons name="logout" size={18} color="#EF4444" className="mr-2" />
        <Text className="text-red-500 font-bold text-sm ml-2">Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
