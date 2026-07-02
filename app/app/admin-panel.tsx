import React from 'react';
import { ScrollView, View, TouchableOpacity, Image, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ADMIN_STATS } from 'libs/mock-db';

export default function AdminPanelScreen() {
  const router = useRouter();

  return (
    <ScrollView
      className="flex-1 bg-[#0F0F12] pt-12"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="mb-6 flex-row items-center justify-between px-4">
        <View className="flex-row items-center">
          <Text className="text-xl font-bold text-white">Admin Panel</Text>
        </View>
        <View className="flex-row space-x-2">
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="mr-2 h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="cog-outline" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            className="h-10 w-10 items-center justify-center rounded-full border border-gray-800 bg-[#16161A]">
            <MaterialCommunityIcons name="bell-outline" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Grid */}
      <View className="mb-6 flex-row flex-wrap justify-between gap-3 px-4">
        {/* Total Users */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="account-group" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">{ADMIN_STATS.totalUsersGrowth}</Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ADMIN_STATS.totalUsers}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Total Users</Text>
        </View>

        {/* Events Created */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="calendar" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">
              {ADMIN_STATS.eventsCreatedGrowth}
            </Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ADMIN_STATS.eventsCreated}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Events Created</Text>
        </View>

        {/* Active Organizers */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="star" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">
              {ADMIN_STATS.activeOrganizersGrowth}
            </Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ADMIN_STATS.activeOrganizers}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Active Organizers</Text>
        </View>

        {/* Revenue */}
        <View className="relative w-[48%] rounded-xl border border-gray-800 bg-[#16161A] p-4">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
              <MaterialCommunityIcons name="currency-usd" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-xs font-bold text-[#10B981]">{ADMIN_STATS.revenueGrowth}</Text>
          </View>
          <Text className="text-2xl font-extrabold text-white">{ADMIN_STATS.revenue}</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Revenue</Text>
        </View>
      </View>

      {/* Popular Categories section */}
      <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-5">
        <Text className="mb-5 text-sm font-bold text-white">Popular Categories</Text>

        <View className="space-y-4">
          {ADMIN_STATS.popularCategories.map((category, idx) => (
            <View key={idx} className="mb-3">
              <View className="mb-1.5 flex-row items-center justify-between">
                <Text className="text-xs font-semibold text-gray-400">{category.name}</Text>
                <Text className="text-xs font-bold text-white">{category.percentage}%</Text>
              </View>
              <View className="h-2 w-full overflow-hidden rounded-full bg-[#25252E]">
                <View
                  style={{ width: `${category.percentage}%` }}
                  className="h-full rounded-full bg-[#6366F1]"
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Manage Section */}
      <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
        <Text className="mb-4 text-sm font-bold text-white">Manage</Text>

        {[
          {
            title: 'Manage Users',
            count: '12,489',
            icon: 'account-multiple-outline',
            route: '/admin/users',
          },
          {
            title: 'Manage Events',
            count: '3,210',
            icon: 'calendar-outline',
            route: '/admin/events',
          },
          { title: 'Categories', count: '12', icon: 'grid', route: '/admin/categories' },
          {
            title: 'Reports & Flags',
            count: '24',
            icon: 'flag-outline',
            badge: true,
            route: '/admin/reports',
          },
          {
            title: 'Payments & Fees',
            count: '$48K',
            icon: 'credit-card-outline',
            route: '/admin/payouts',
          },
        ].map((item, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => router.push(item.route as any)}
            className={`flex-row items-center justify-between py-3 ${
              idx < 4 ? 'border-b border-gray-800/60' : ''
            }`}>
            <View className="flex-row items-center">
              <View className="mr-3 h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
                <MaterialCommunityIcons name={item.icon as any} size={16} color="#9CA3AF" />
              </View>
              <Text className="text-sm font-medium text-white">{item.title}</Text>
            </View>

            <View className="flex-row items-center">
              {item.badge && <View className="mr-2 h-2 w-2 rounded-full bg-red-500" />}
              <Text className="mr-1 text-xs font-semibold text-gray-400">{item.count}</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color="#4B5563" />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Operations Section */}
      <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
        <Text className="mb-4 text-sm font-bold text-white">Operations & Tools</Text>

        {[
          {
            title: 'Organizer Verification',
            info: '2 Pending',
            icon: 'shield-check-outline',
            route: '/admin/organizer-verification',
          },
          {
            title: 'Support Ticket Inbox',
            info: '2 Open',
            icon: 'email-open-outline',
            route: '/admin/support',
          },
          {
            title: 'Push Broadcaster',
            info: 'Send alerts',
            icon: 'bullhorn-outline',
            route: '/admin/notifications',
          },
          {
            title: 'Audit Security Logs',
            info: 'View activity',
            icon: 'history',
            route: '/admin/audit-logs',
          },
        ].map((item, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => router.push(item.route as any)}
            className={`flex-row items-center justify-between py-3 ${
              idx < 3 ? 'border-b border-gray-800/60' : ''
            }`}>
            <View className="flex-row items-center">
              <View className="mr-3 h-8 w-8 items-center justify-center rounded-lg bg-[#1E1E24]">
                <MaterialCommunityIcons name={item.icon as any} size={16} color="#9CA3AF" />
              </View>
              <Text className="text-sm font-medium text-white">{item.title}</Text>
            </View>

            <View className="flex-row items-center">
              <Text className="mr-1 text-xs text-gray-500">{item.info}</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color="#4B5563" />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Users List */}
      <View className="px-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-base font-bold text-white">Recent Users</Text>
          <TouchableOpacity>
            <Text className="text-xs font-semibold text-[#6366F1]">See all</Text>
          </TouchableOpacity>
        </View>

        {ADMIN_STATS.recentUsers.map((user) => (
          <View
            key={user.id}
            className="mb-3 flex-row items-center justify-between rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View className="flex-row items-center">
              <Image source={{ uri: user.avatar }} className="h-10 w-10 rounded-full" />
              <View className="ml-3">
                <Text className="text-sm font-bold text-white">{user.name}</Text>
                <Text className="mt-0.5 text-[10px] text-gray-500">{user.date}</Text>
              </View>
            </View>
            <View
              className={`rounded px-2.5 py-1 ${
                user.role === 'Organizer' ? 'bg-[#212701]' : 'bg-[#E0E7FF]'
              }`}>
              <Text
                className={`text-[10px] font-bold ${
                  user.role === 'Organizer' ? 'text-[#10B981]' : 'text-[#6366F1]'
                }`}>
                {user.role}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
