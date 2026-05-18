"use client";

import { create } from "zustand";
import api from "@/lib/axios";

// ── Types ──────────────────────────────────────────────────────

export interface ChatMessage {
  id?: number;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
}

export interface SuggestedBook {
  id: number;
  title: string;
  author: string;
  price: number;
  cover_image?: string;
}

export interface ConversationSummary {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
}

// ── State ──────────────────────────────────────────────────────

interface ChatState {
  isOpen: boolean;
  isLoading: boolean;
  showHistory: boolean;
  messages: ChatMessage[];
  conversationId: number | null;
  conversations: ConversationSummary[];
  suggestedBooks: SuggestedBook[];

  toggleChat: () => void;
  setShowHistory: (show: boolean) => void;
  sendMessage: (message: string) => Promise<void>;
  loadConversations: () => Promise<void>;
  switchConversation: (id: number) => Promise<void>;
  newConversation: () => void;
  deleteConversation: (id: number) => Promise<void>;
}

// ── Store ──────────────────────────────────────────────────────

export const useChatStore = create<ChatState>((set, get) => ({
  isOpen: false,
  isLoading: false,
  showHistory: false,
  messages: [],
  conversationId: null,
  conversations: [],
  suggestedBooks: [],

  toggleChat: () => set((s) => ({ isOpen: !s.isOpen })),

  setShowHistory: (show) => set({ showHistory: show }),

  sendMessage: async (message: string) => {
    const { conversationId } = get();

    // Add user message optimistically
    const userMsg: ChatMessage = { role: "user", content: message };
    set((s) => ({
      messages: [...s.messages, userMsg],
      isLoading: true,
      suggestedBooks: [],
    }));

    try {
      const { data } = await api.post("/chat", {
        message,
        conversation_id: conversationId,
      });

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: data.reply,
      };

      set((s) => ({
        messages: [...s.messages, assistantMsg],
        conversationId: data.conversation_id,
        suggestedBooks: data.suggested_books || [],
        isLoading: false,
      }));
    } catch (err: any) {
      // If 401, show a friendly message instead of an error
      const is401 = err?.response?.status === 401;
      const errorMsg: ChatMessage = {
        role: "assistant",
        content: is401
          ? "Please **log in** to chat with me! I need to know who I'm helping so I can give you personalized recommendations. 🔐"
          : "I'm having trouble connecting right now. Please try again in a moment! 🔧",
      };
      set((s) => ({
        messages: [...s.messages, errorMsg],
        isLoading: false,
      }));
    }
  },

  loadConversations: async () => {
    try {
      const { data } = await api.get("/chat/conversations");
      set({ conversations: data });
    } catch {
      // silently fail — user may not be logged in
    }
  },

  switchConversation: async (id: number) => {
    try {
      const { data } = await api.get(`/chat/conversations/${id}`);
      set({
        conversationId: data.id,
        messages: data.messages.map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          created_at: m.created_at,
        })),
        showHistory: false,
        suggestedBooks: [],
      });
    } catch {
      // Handle error silently
    }
  },

  newConversation: () =>
    set({
      conversationId: null,
      messages: [],
      suggestedBooks: [],
      showHistory: false,
    }),

  deleteConversation: async (id: number) => {
    try {
      await api.delete(`/chat/conversations/${id}`);
      const { conversationId } = get();
      set((s) => ({
        conversations: s.conversations.filter((c) => c.id !== id),
      }));
      // If we deleted the active conversation, reset
      if (conversationId === id) {
        get().newConversation();
      }
    } catch {
      // Handle error silently
    }
  },
}));
