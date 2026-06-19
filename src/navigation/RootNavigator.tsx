import React from 'react';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Authenticated, Unauthenticated, AuthLoading } from 'convex/react';
import { colors } from '../theme/theme';
import { GlassTabBar } from '../components/GlassTabBar';
import { HomeScreen } from '../screens/HomeScreen';
import { SalesScreen } from '../screens/SalesScreen';
import { MeScreen } from '../screens/MeScreen';
import { MapBrowseScreen } from '../screens/MapBrowseScreen';
import { SaleDetailScreen } from '../screens/SaleDetailScreen';
import { BookDetailScreen } from '../screens/BookDetailScreen';
import { SellScreen } from '../screens/SellScreen';
import { RentListScreen } from '../screens/RentListScreen';
import { MessagesScreen } from '../screens/MessagesScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { AuthScreen } from '../screens/AuthScreen';
import type { RootStackParamList } from './types';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

function Tabs() {
  return (
    <Tab.Navigator tabBar={(props) => <GlassTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="home" component={HomeScreen} />
      <Tab.Screen name="sales" component={SalesScreen} />
      <Tab.Screen name="rent" component={MapBrowseScreen} />
      <Tab.Screen name="me" component={MeScreen} />
    </Tab.Navigator>
  );
}

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.tx,
    primary: colors.lime,
    border: colors.line,
  },
};

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="SaleDetail" component={SaleDetailScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Sell" component={SellScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="RentList" component={RentListScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Messages" component={MessagesScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <AuthLoading>
        <View style={{ flex: 1, backgroundColor: colors.bg }} />
      </AuthLoading>
      <Unauthenticated>
        <AuthScreen />
      </Unauthenticated>
      <Authenticated>
        <AppStack />
      </Authenticated>
    </NavigationContainer>
  );
}
