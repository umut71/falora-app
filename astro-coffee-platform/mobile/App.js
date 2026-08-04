import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import HoroscopeScreen from './src/screens/HoroscopeScreen';
import UploadFortuneScreen from './src/screens/UploadFortuneScreen';
import FortuneResultScreen from './src/screens/FortuneResultScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import StarMapScreen from './src/screens/StarMapScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#03010f' }}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {user ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'FALORA' }} />
          <Stack.Screen name="Horoscope" component={HoroscopeScreen} options={{ title: 'Günlük Burç Yorumu' }} />
          <Stack.Screen name="Upload" component={UploadFortuneScreen} options={{ title: 'Kahve Falı Analizi' }} />
          <Stack.Screen name="FortuneResult" component={FortuneResultScreen} options={{ title: 'Kahve Falın' }} />
          <Stack.Screen name="Subscription" component={SubscriptionScreen} options={{ title: 'Abonelik' }} />
          <Stack.Screen name="StarMap" component={StarMapScreen} options={{ title: 'Yıldız Haritası' }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ayarlar' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
