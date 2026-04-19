import { create } from 'zustand';
import type { ChatMessage, ChatState } from '../types';

interface ChatStore extends ChatState {
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setIsConnected: (isConnected: boolean) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isConnected: false,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message].slice(-100) })),
  setMessages: (messages) => set({ messages }),
  setIsConnected: (isConnected) => set({ isConnected }),
  clearMessages: () => set({ messages: [] }),
}));