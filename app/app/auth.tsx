import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
} from 'react-native';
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
      className="flex-1 bg-[#0F0F12]">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="web-scale-in flex-1 justify-center px-6 pb-12 pt-16">
          {/* Logo & Header */}
          <View className="mb-10 items-center">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-[#6366F1] shadow-lg shadow-[#6366F1]/30">
              <MaterialCommunityIcons name="calendar-multiselect" size={32} color="white" />
            </View>
            <Text className="text-3xl font-extrabold tracking-tight text-white">Evently</Text>
            <Text className="mt-1 text-sm text-gray-500">Discover. Book. Organize.</Text>
          </View>

          {/* Form */}
          <View className="space-y-4">
            <Text className="mb-2 text-lg font-bold text-white">
              {isRegister ? 'Create your account' : 'Sign in to your account'}
            </Text>

            {/* Email Input */}
            <View className="mb-3 flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3">
              <MaterialCommunityIcons
                name="email-outline"
                size={20}
                color="#9CA3AF"
                className="mr-3"
              />
              <TextInput
                placeholder="Email address"
                placeholderTextColor="#4B5563"
                value={email}
                onChangeText={setEmail}
                className="flex-1 bg-transparent text-sm text-white"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <View className="mb-6 flex-row items-center rounded-xl border border-gray-800 bg-[#16161A] px-4 py-3">
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color="#9CA3AF"
                className="mr-3"
              />
              <TextInput
                placeholder="Password"
                placeholderTextColor="#4B5563"
                value={password}
                onChangeText={setPassword}
                className="flex-1 bg-transparent text-sm text-white"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="pl-2">
                <MaterialCommunityIcons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={() => handleSignIn('Attendee')}
              className="web-hover-button mb-4 items-center rounded-xl bg-[#6366F1] py-4 shadow-md shadow-[#6366F1]/20"
              disabled={loading}>
              <Text className="text-base font-bold text-white">
                {loading ? 'Processing...' : isRegister ? 'Sign Up' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            {/* Toggle Signin/Signup */}
            <TouchableOpacity
              onPress={() => setIsRegister(!isRegister)}
              className="items-center py-2">
              <Text className="text-xs text-gray-400">
                {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                <Text className="font-semibold text-[#6366F1]">
                  {isRegister ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Role Switcher (Simulated) */}
          <View className="mt-12 rounded-2xl border border-gray-800 bg-[#16161A] p-4">
            <Text className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-gray-400">
              Dev Role Access (Simulation Mode)
            </Text>
            <View className="flex-row justify-between space-x-2">
              <TouchableOpacity
                onPress={() => handleSignIn('Attendee')}
                className="web-hover-button mr-1 flex-1 items-center rounded-lg border border-gray-800 bg-[#1E1E24] py-2.5">
                <MaterialCommunityIcons name="account" size={18} color="#9CA3AF" />
                <Text className="mt-1 text-[11px] font-bold text-white">Attendee</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSignIn('Organizer')}
                className="web-hover-button mr-1 flex-1 items-center rounded-lg border border-gray-800 bg-[#1E1E24] py-2.5">
                <MaterialCommunityIcons name="store" size={18} color="#9CA3AF" />
                <Text className="mt-1 text-[11px] font-bold text-white">Organizer</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSignIn('Admin')}
                className="web-hover-button flex-1 items-center rounded-lg border border-gray-800 bg-[#1E1E24] py-2.5">
                <MaterialCommunityIcons name="shield-account" size={18} color="#9CA3AF" />
                <Text className="mt-1 text-[11px] font-bold text-white">Admin</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
