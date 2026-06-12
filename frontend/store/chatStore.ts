"use client";

import { create } from "zustand";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  isNew?: boolean;
};

type ChatState = {
  messages: ChatMessage[];
  sessionId: string | null;
  isTyping: boolean;
  riskFlag: boolean;
  addMessage: (message: ChatMessage) => void;
  setSessionId: (sessionId: string) => void;
  setTyping: (isTyping: boolean) => void;
  setRiskFlag: (riskFlag: boolean) => void;
  reset: () => void;
};

export const useChatStore = create<ChatState>((set) => ({
  messages: [
    {
      id: "initial-msg",
      role: "assistant",
      content: `Hello. I'm Saathi, your wellness companion.\nThis is a safe, private space — nothing you share here \nleaves this conversation.\nWhat's been on your mind lately?`,
      timestamp: new Date().toISOString(),
    }
  ],
  sessionId: null,
  isTyping: false,
  riskFlag: false,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setSessionId: (sessionId) => set({ sessionId }),
  setTyping: (isTyping) => set({ isTyping }),
  setRiskFlag: (riskFlag) => set({ riskFlag }),
  reset: () => set({ messages: [], sessionId: null, isTyping: false, riskFlag: false }),
}));
