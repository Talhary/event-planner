import React, { useState } from 'react';
import { View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../libs/auth-context';

export default function AuthScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignIn = async (role: 'Attendee' | 'Organizer' | 'Admin' = 'Attendee') => {
    setLoading(true);
    // Simulate sign in delay
    setTimeout(async () => {
      await signIn(email || 'user@example.com', role);
      setLoading(false);
      if (role === 'Organizer') {
        router.replace('/organizer-dashboard');
      } else if (role === 'Admin') {
        router.replace('/admin-panel');
      } else {
        router.replace('/(tabs)');
      }
    }, 800);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#0F0F12]"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 justify-center px-6 pt-16 pb-12 web-scale-in">
          {/* Logo & Header */}
          <View className="items-center mb-10">
            <View className="w-16 h-16 bg-[#6366F1] rounded-2xl items-center justify-center mb-4 shadow-lg shadow-[#6366F1]/30">
              <MaterialCommunityIcons name="calendar-multiselect" size={32} color="white" />
            </View>
            <Text className="text-3xl font-extrabold text-white tracking-tight">Evently</Text>
            <Text className="text-gray-500 text-sm mt-1">Discover. Book. Organize.</Text>
          </View>

          {/* Form */}
          <View className="space-y-4">
            <Text className="text-white text-lg font-bold mb-2">
              {isRegister ? 'Create your account' : 'Sign in to your account'}
            </Text>

            {/* Email Input */}
            <View className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 flex-row items-center mb-3">
              <MaterialCommunityIcons name="email-outline" size={20} color="#9CA3AF" className="mr-3" />
              <TextInput
                placeholder="Email address"
                placeholderTextColor="#4B5563"
                value={email}
                onChangeText={setEmail}
                className="flex-1 text-white text-sm bg-transparent"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <View className="bg-[#16161A] border border-gray-800 rounded-xl px-4 py-3 flex-row items-center mb-6">
               <MaterialCommunityIcons name="lock-outline" size={20} color="#9CA3AF" className="mr-3" />
               <TextInput
                 placeholder="Password"
                 placeholderTextColor="#4B5563"
                 value={password}
                 onChangeText={setPassword}
                 className="flex-1 text-white text-sm bg-transparent"
                 secureTextEntry={!showPassword}
                 autoCapitalize="none"
               />
               <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="pl-2">
                 <MaterialCommunityIcons 
                   name={showPassword ? "eye-off-outline" : "eye-outline"} 
                   size={20} 
                   color="#9CA3AF" 
                 />
               </TouchableOpacity>
             </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={() => handleSignIn('Attendee')}
              className="bg-[#6366F1] py-4 rounded-xl items-center mb-4 shadow-md shadow-[#6366F1]/20 web-hover-button"
              disabled={loading}
            >
              <Text className="text-white font-bold text-base">
                {loading ? 'Processing...' : isRegister ? 'Sign Up' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            {/* Toggle Signin/Signup */}
            <TouchableOpacity
              onPress={() => setIsRegister(!isRegister)}
              className="items-center py-2"
            >
              <Text className="text-gray-400 text-xs">
                {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                <Text className="text-[#6366F1] font-semibold">{isRegister ? 'Sign In' : 'Sign Up'}</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Role Switcher (Simulated) */}
          <View className="mt-12 bg-[#16161A] border border-gray-800 rounded-2xl p-4">
            <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-3 text-center">
              Dev Role Access (Simulation Mode)
            </Text>
            <View className="flex-row justify-between space-x-2">
              <TouchableOpacity
                onPress={() => handleSignIn('Attendee')}
                className="flex-1 bg-[#1E1E24] border border-gray-800 py-2.5 rounded-lg items-center mr-1 web-hover-button"
              >
                <MaterialCommunityIcons name="account" size={18} color="#9CA3AF" />
                <Text className="text-white text-[11px] font-bold mt-1">Attendee</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSignIn('Organizer')}
                className="flex-1 bg-[#1E1E24] border border-gray-800 py-2.5 rounded-lg items-center mr-1 web-hover-button"
              >
                <MaterialCommunityIcons name="store" size={18} color="#9CA3AF" />
                <Text className="text-white text-[11px] font-bold mt-1">Organizer</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSignIn('Admin')}
                className="flex-1 bg-[#1E1E24] border border-gray-800 py-2.5 rounded-lg items-center web-hover-button"
              >
                <MaterialCommunityIcons name="shield-account" size={18} color="#9CA3AF" />
                <Text className="text-white text-[11px] font-bold mt-1">Admin</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
