import { ConvexReactClient } from 'convex/react';
import * as SecureStore from 'expo-secure-store';

export const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

// Token store for Convex Auth on native (expo-secure-store).
export const secureStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: SecureStore.deleteItemAsync,
};
