import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const tokenKey = 'cesta_duo_device_token';

export interface TokenStore {
  get(): Promise<string | null>;
  set(value: string): Promise<void>;
  remove(): Promise<void>;
}

export const secureTokenStore: TokenStore = {
  get: () => Platform.OS === 'web'
    ? Promise.resolve(globalThis.localStorage?.getItem(tokenKey) ?? null)
    : SecureStore.getItemAsync(tokenKey),
  set: (value) => Platform.OS === 'web'
    ? Promise.resolve(globalThis.localStorage?.setItem(tokenKey, value))
    : SecureStore.setItemAsync(tokenKey, value),
  remove: () => Platform.OS === 'web'
    ? Promise.resolve(globalThis.localStorage?.removeItem(tokenKey))
    : SecureStore.deleteItemAsync(tokenKey),
};
