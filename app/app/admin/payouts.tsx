import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PayoutsScreen() {
  const router = useRouter();
  const [commission, setCommission] = useState(10);
  const [payoutRequests, setPayoutRequests] = useState([
    { id: 'p1', name: 'Sofia Rivera', amount: 450, status: 'Pending', date: 'Jun 12' },
    { id: 'p2', name: 'TechFuture Group', amount: 1200, status: 'Pending', date: 'Jun 13' },
    { id: 'p3', name: 'Brooklyn Food Council', amount: 980, status: 'Processed', date: 'Jun 10' },
  ]);

  const handleApprovePayout = (id: string, name: string, amount: number) => {
    Alert.alert('Approve Payout', `Approve bank payout of $${amount} to ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve & Pay',
        onPress: () => {
          setPayoutRequests((prev) =>
            prev.map((p) => {
              if (p.id === id) return { ...p, status: 'Processed' };
              return p;
            })
          );
          Alert.alert('Success', `Payout of $${amount} processed for ${name}.`);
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
          <Text className="text-xl font-bold text-white">Payouts & Commission</Text>
          <Text className="mt-0.5 text-xs text-gray-500">Manage organizer earnings & fees</Text>
        </View>
      </View>

      {/* Commission Control card */}
      <View className="mx-4 mb-6 rounded-2xl border border-gray-800 bg-[#16161A] p-5">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-sm font-bold text-white">Platform Fee Commission</Text>
          <Text className="text-base font-extrabold text-[#6366F1]">{commission}%</Text>
        </View>
        <Text className="mb-4 text-xs text-gray-500">
          Percentage fee applied globally to paid event ticket transactions.
        </Text>
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => setCommission(Math.max(0, commission - 1))}
            className="h-10 w-10 items-center justify-center rounded-lg border border-gray-800 bg-[#1E1E24]">
            <MaterialCommunityIcons name="minus" size={16} color="white" />
          </TouchableOpacity>
          <Text className="text-xs text-gray-400">Adjust Rate</Text>
          <TouchableOpacity
            onPress={() => setCommission(Math.min(100, commission + 1))}
            className="h-10 w-10 items-center justify-center rounded-lg border border-gray-800 bg-[#1E1E24]">
            <MaterialCommunityIcons name="plus" size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Ledger lists */}
      <View className="px-4">
        <Text className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">
          Organizer Payout Requests
        </Text>

        {payoutRequests.map((payout) => (
          <View
            key={payout.id}
            className="mb-3 flex-row items-center justify-between rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <View>
              <Text className="text-sm font-bold text-white">{payout.name}</Text>
              <View className="mt-1 flex-row items-center">
                <Text className="text-xs text-gray-500">{payout.date}</Text>
                <View className="mx-2 h-1.5 w-1.5 rounded-full bg-gray-600" />
                <Text
                  className={`text-[10px] font-bold ${payout.status === 'Processed' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
                  {payout.status}
                </Text>
              </View>
            </View>

            <View className="items-end">
              <Text className="mb-1.5 text-base font-extrabold text-white">${payout.amount}</Text>

              {payout.status === 'Pending' && (
                <TouchableOpacity
                  onPress={() => handleApprovePayout(payout.id, payout.name, payout.amount)}
                  className="rounded-lg bg-[#6366F1] px-3 py-1">
                  <Text className="text-[10px] font-bold text-white">Approve</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
