import React from 'react';
import { ScrollView, View, TouchableOpacity, Image, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ADMIN_STATS } from 'libs/mock-db';

export default function AdminPanelScreen() {
  const router = useRouter();

  return (
    <ScrollView className="flex-1 bg-[#0F0F12] pt-12" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 mb-6">
        <View className="flex-row items-center">
          <Text className="text-xl font-bold text-white">Admin Panel</Text>
        </View>
        <View className="flex-row space-x-2">
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center mr-2"
          >
            <MaterialCommunityIcons name="cog-outline" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            className="w-10 h-10 bg-[#16161A] border border-gray-800 rounded-full items-center justify-center"
          >
            <MaterialCommunityIcons name="bell-outline" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Grid */}
      <View className="px-4 flex-row flex-wrap gap-3 justify-between mb-6">
        {/* Total Users */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="account-group" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ADMIN_STATS.totalUsersGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ADMIN_STATS.totalUsers}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Total Users</Text>
        </View>

        {/* Events Created */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="calendar" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ADMIN_STATS.eventsCreatedGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ADMIN_STATS.eventsCreated}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Events Created</Text>
        </View>

        {/* Active Organizers */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="star" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ADMIN_STATS.activeOrganizersGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ADMIN_STATS.activeOrganizers}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Active Organizers</Text>
        </View>

        {/* Revenue */}
        <View className="bg-[#16161A] border border-gray-800 rounded-xl p-4 w-[48%] relative">
          <View className="flex-row justify-between items-center mb-2">
            <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center">
              <MaterialCommunityIcons name="currency-usd" size={18} color="#9CA3AF" />
            </View>
            <Text className="text-[#10B981] text-xs font-bold">{ADMIN_STATS.revenueGrowth}</Text>
          </View>
          <Text className="text-white text-2xl font-extrabold">{ADMIN_STATS.revenue}</Text>
          <Text className="text-gray-500 text-xs mt-0.5">Revenue</Text>
        </View>
      </View>

      {/* Popular Categories section */}
      <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-5 mb-6">
        <Text className="text-white text-sm font-bold mb-5">Popular Categories</Text>

        <View className="space-y-4">
          {ADMIN_STATS.popularCategories.map((category, idx) => (
            <View key={idx} className="mb-3">
              <View className="flex-row justify-between items-center mb-1.5">
                <Text className="text-gray-400 text-xs font-semibold">{category.name}</Text>
                <Text className="text-white text-xs font-bold">{category.percentage}%</Text>
              </View>
              <View className="h-2 bg-[#25252E] rounded-full w-full overflow-hidden">
                <View
                  style={{ width: `${category.percentage}%` }}
                  className="h-full bg-[#6366F1] rounded-full"
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Manage Section */}
      <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-6">
        <Text className="text-white text-sm font-bold mb-4">Manage</Text>

        {[
          { title: 'Manage Users', count: '12,489', icon: 'account-multiple-outline', route: '/admin/users' },
          { title: 'Manage Events', count: '3,210', icon: 'calendar-outline', route: '/admin/events' },
          { title: 'Categories', count: '12', icon: 'grid', route: '/admin/categories' },
          { title: 'Reports & Flags', count: '24', icon: 'flag-outline', badge: true, route: '/admin/reports' },
          { title: 'Payments & Fees', count: '$48K', icon: 'credit-card-outline', route: '/admin/payouts' }
        ].map((item, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => router.push(item.route as any)}
            className={`flex-row items-center justify-between py-3 ${idx < 4 ? 'border-b border-gray-800/60' : ''
              }`}
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center mr-3">
                <MaterialCommunityIcons name={item.icon as any} size={16} color="#9CA3AF" />
              </View>
              <Text className="text-white text-sm font-medium">{item.title}</Text>
            </View>

            <View className="flex-row items-center">
              {item.badge && <View className="w-2 h-2 bg-red-500 rounded-full mr-2" />}
              <Text className="text-gray-400 text-xs font-semibold mr-1">{item.count}</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color="#4B5563" />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Operations Section */}
      <View className="mx-4 bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-6">
        <Text className="text-white text-sm font-bold mb-4">Operations & Tools</Text>

        {[
          { title: 'Organizer Verification', info: '2 Pending', icon: 'shield-check-outline', route: '/admin/organizer-verification' },
          { title: 'Support Ticket Inbox', info: '2 Open', icon: 'email-open-outline', route: '/admin/support' },
          { title: 'Push Broadcaster', info: 'Send alerts', icon: 'bullhorn-outline', route: '/admin/notifications' },
          { title: 'Audit Security Logs', info: 'View activity', icon: 'history', route: '/admin/audit-logs' }
        ].map((item, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => router.push(item.route as any)}
            className={`flex-row items-center justify-between py-3 ${idx < 3 ? 'border-b border-gray-800/60' : ''
              }`}
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 bg-[#1E1E24] rounded-lg items-center justify-center mr-3">
                <MaterialCommunityIcons name={item.icon as any} size={16} color="#9CA3AF" />
              </View>
              <Text className="text-white text-sm font-medium">{item.title}</Text>
            </View>

            <View className="flex-row items-center">
              <Text className="text-gray-500 text-xs mr-1">{item.info}</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color="#4B5563" />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Users List */}
      <View className="px-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-bold text-white">Recent Users</Text>
          <TouchableOpacity>
            <Text className="text-[#6366F1] text-xs font-semibold">See all</Text>
          </TouchableOpacity>
        </View>

        {ADMIN_STATS.recentUsers.map((user) => (
          <View key={user.id} className="flex-row bg-[#16161A] border border-gray-800 rounded-2xl p-4 mb-3 items-center justify-between">
            <View className="flex-row items-center">
              <Image source={{ uri: user.avatar }} className="w-10 h-10 rounded-full" />
              <View className="ml-3">
                <Text className="text-white text-sm font-bold">{user.name}</Text>
                <Text className="text-gray-500 text-[10px] mt-0.5">{user.date}</Text>
              </View>
            </View>
            <View className={`px-2.5 py-1 rounded ${user.role === 'Organizer' ? 'bg-[#212701]' : 'bg-[#E0E7FF]'
              }`}>
              <Text className={`text-[10px] font-bold ${user.role === 'Organizer' ? 'text-[#10B981]' : 'text-[#6366F1]'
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
