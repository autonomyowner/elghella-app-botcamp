import { ConvexReactClient } from 'convex/react';
import * as SecureStore from 'expo-secure-store';

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;
if (!convexUrl) {
  // Inlined at build time; if missing, the build env was misconfigured. Fail
  // with a clear message rather than a cryptic client error deep in render.
  throw new Error('EXPO_PUBLIC_CONVEX_URL is not set — check the EAS build profile env.');
}

export const convex = new ConvexReactClient(convexUrl, {
  unsavedChangesWarning: false,
});

// Token store for Convex Auth on native (expo-secure-store).
export const secureStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: SecureStore.deleteItemAsync,
};
