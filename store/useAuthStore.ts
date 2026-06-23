import { create } from 'zustand';
import { router } from 'expo-router';

interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  /** Sync the store with Clerk's useAuth()/useUser() state from the component layer. */
  setAuth: (state: { isLoading: boolean; isAuthenticated: boolean; userId: string | null }) => void;
  /** Returns the current userId, or redirects to the sign-in screen and returns null. */
  requireAuth: () => string | null;
  /** Sign out clears local state (Clerk signOut is called separately in the UI). */
  clear: () => void;
}

/**
 * Mirrors Clerk's auth state into a zustand store so non-component modules
 * (stores, helpers) can read the current userId. The actual Clerk session is
 * the source of truth — a component calls setAuth() whenever Clerk's
 * useAuth()/useUser() values change.
 */
export const useAuthStore = create<AuthState>((set, get) => ({
  isLoading: true,
  isAuthenticated: false,
  userId: null,
  setAuth: ({ isLoading, isAuthenticated, userId }) =>
    set({ isLoading, isAuthenticated, userId }),
  requireAuth: () => {
    const { userId, isAuthenticated } = get();
    if (userId && isAuthenticated) return userId;
    // Not authenticated — bounce to the sign-in flow. Use replace so the user
    // can't swipe back into a gated screen.
    if (typeof window !== 'undefined') {
      router.replace('/(auth)/sign-in');
    }
    return null;
  },
  clear: () => set({ isAuthenticated: false, userId: null, isLoading: false }),
}));
