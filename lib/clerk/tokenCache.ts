import * as SecureStore from 'expo-secure-store';

/**
 * Clerk token cache backed by expo-secure-store (Keychain on iOS, Keystore on
 * Android). Clerk calls getToken/saveToken with its own cache key; we persist
 * the JWT securely so sessions survive app restarts.
 *
 * SecureStore values are limited to ~2KB; Clerk handles chunking across
 * multiple keys, so each key/value pair stays well under the limit.
 */
export const tokenCache = {
  async getToken(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      // A read failure (e.g. keychain locked) is non-fatal — Clerk will simply
      // re-authenticate.
      return null;
    }
  },
  async saveToken(key: string, token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, token);
    } catch {
      // Swallow write failures; the session still lives in memory.
    }
  },
};
