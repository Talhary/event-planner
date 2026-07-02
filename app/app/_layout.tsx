import React from 'react'
import { Stack } from 'expo-router';
import '../global.css';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { AuthProvider } from '../libs/auth-context';

export default function TabsLayout() {
    return (
        <AuthProvider>
            <PaperProvider>
                <SafeAreaProvider>
                    <Stack screenOptions={{ headerShown: false }}>
                        <Stack.Screen name="(tabs)" />
                    </Stack>
                </SafeAreaProvider>
            </PaperProvider>
        </AuthProvider>
    );
}