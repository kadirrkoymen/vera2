import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  age: number;
  photos: string[];
  location: { lat: number; lng: number };
  lastActive: string;
  isOnline: boolean;
}

interface Match {
  id: string;
  userId: string;
  matchedUserId: string;
  compatibility: number;
  timestamp: string;
}

interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

interface UserState {
  // State
  users: User[];
  matches: Match[];
  messages: Record<string, Message[]>;
  currentUser: User | null;
  onlineUsers: Set<string>;
  
  // Performance optimizations
  userCache: Map<string, User>;
  lastFetch: Record<string, number>;
  
  // Actions
  setUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  setMatches: (matches: Match[]) => void;
  addMatch: (match: Match) => void;
  addMessage: (message: Message) => void;
  setUserOnline: (userId: string, isOnline: boolean) => void;
  
  // Optimized getters
  getNearbyUsers: (location: { lat: number; lng: number }, radius: number) => User[];
  getCachedUser: (userId: string) => User | null;
  getRecentMessages: (chatId: string, limit?: number) => Message[];
}

export const useUserStore = create<UserState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    users: [],
    matches: [],
    messages: {},
    currentUser: null,
    onlineUsers: new Set(),
    userCache: new Map(),
    lastFetch: {},

    // Actions with performance optimizations
    setUsers: (users) => {
      const userCache = new Map();
      users.forEach(user => userCache.set(user.id, user));
      
      set({ 
        users, 
        userCache,
        lastFetch: { ...get().lastFetch, users: Date.now() }
      });
    },

    addUser: (user) => {
      const state = get();
      const userCache = new Map(state.userCache);
      userCache.set(user.id, user);
      
      set({
        users: [...state.users, user],
        userCache
      });
    },

    updateUser: (userId, updates) => {
      const state = get();
      const userCache = new Map(state.userCache);
      const existingUser = userCache.get(userId);
      
      if (existingUser) {
        const updatedUser = { ...existingUser, ...updates };
        userCache.set(userId, updatedUser);
        
        set({
          users: state.users.map(u => u.id === userId ? updatedUser : u),
          userCache
        });
      }
    },

    setMatches: (matches) => set({ 
      matches,
      lastFetch: { ...get().lastFetch, matches: Date.now() }
    }),

    addMatch: (match) => set((state) => ({
      matches: [...state.matches, match]
    })),

    addMessage: (message) => set((state) => {
      const chatMessages = state.messages[message.chatId] || [];
      
      // Prevent duplicates
      if (chatMessages.some(m => m.id === message.id)) {
        return state;
      }
      
      // Keep only last 100 messages per chat for memory efficiency
      const updatedMessages = [...chatMessages, message].slice(-100);
      
      return {
        messages: {
          ...state.messages,
          [message.chatId]: updatedMessages
        }
      };
    }),

    setUserOnline: (userId, isOnline) => {
      const state = get();
      const onlineUsers = new Set(state.onlineUsers);
      
      if (isOnline) {
        onlineUsers.add(userId);
      } else {
        onlineUsers.delete(userId);
      }
      
      set({ onlineUsers });
    },

    // Optimized getters
    getNearbyUsers: (location, radius) => {
      const state = get();
      
      return state.users.filter(user => {
        const distance = calculateDistance(
          location.lat, location.lng,
          user.location.lat, user.location.lng
        );
        return distance <= radius;
      });
    },

    getCachedUser: (userId) => {
      return get().userCache.get(userId) || null;
    },

    getRecentMessages: (chatId, limit = 50) => {
      const messages = get().messages[chatId] || [];
      return messages.slice(-limit);
    }
  }))
);

// Utility function for distance calculation
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Performance monitoring for store
export const monitorStorePerformance = () => {
  const store = useUserStore.getState();
  
  console.log('Store Performance:', {
    usersCount: store.users.length,
    matchesCount: store.matches.length,
    messagesCount: Object.keys(store.messages).length,
    cacheSize: store.userCache.size,
    onlineUsersCount: store.onlineUsers.size
  });
};