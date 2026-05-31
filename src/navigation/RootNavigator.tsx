import React from 'react';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../theme/theme';
import { GlassTabBar } from '../components/GlassTabBar';
import { HomeScreen } from '../screens/HomeScreen';
import { SalesScreen } from '../screens/SalesScreen';
import { MeScreen } from '../screens/MeScreen';
import { MapBrowseScreen } from '../screens/MapBrowseScreen';
import { SaleDetailScreen } from '../screens/SaleDetailScreen';
import { BookDetailScreen } from '../screens/BookDetailScreen';
import { SellScreen } from '../screens/SellScreen';
import type { RootStackParamList } from './types';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

function Tabs() {
  return (
    <Tab.Navigator tabBar={(props) => <GlassTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="home" component={HomeScreen} />
      <Tab.Screen name="sales" component={SalesScreen} />
      <Tab.Screen name="rent">{() => <MapBrowseScreen type="rent" />}</Tab.Screen>
      <Tab.Screen name="cold">{() => <MapBrowseScreen type="cold" />}</Tab.Screen>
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

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="SaleDetail" component={SaleDetailScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Sell" component={SellScreen} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
