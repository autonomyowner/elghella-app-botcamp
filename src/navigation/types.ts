import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Tabs: undefined;
  SaleDetail: { id: string };
  BookDetail: { id: string; kind: 'rent' | 'cold' };
  Sell: undefined;
  RentList: undefined;
  Messages: undefined;
  Chat: { conversationId: string; name: string };
};

export type TabParamList = {
  home: undefined;
  sales: undefined;
  rent: undefined;
  me: undefined;
};

/* navigate() bubbles to the right navigator, so a merged type lets any screen
   switch tabs AND open the modal stack with one typed navigation object. */
export type AppNav = NativeStackNavigationProp<RootStackParamList & TabParamList>;
export const useAppNav = () => useNavigation<AppNav>();
