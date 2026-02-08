import { create } from "zustand";
import type { ChatMessage, SessionInfo } from "../types";

interface ChatStore {
  // Current session
  sessionId: string;
  messages: ChatMessage[];
  sessions: SessionInfo[];

  // Actions
  setSessionId: (id: string) => void;
  setMessages: (msgs: ChatMessage[]) => void;
  addMessage: (msg: ChatMessage) => void;
  updateLastAIMessage: (content: string) => void;
  setSessions: (sessions: SessionInfo[]) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  sessionId: "",
  messages: [],
  sessions: [],

  setSessionId: (id) => set({ sessionId: id }),
  setMessages: (msgs) => set({ messages: msgs }),
  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),
  updateLastAIMessage: (content) =>
    set((state) => {
      const msgs = [...state.messages];
      const lastIdx = msgs.length - 1;
      if (lastIdx >= 0 && msgs[lastIdx].role === "ai") {
        msgs[lastIdx] = { ...msgs[lastIdx], content };
      }
      return { messages: msgs };
    }),
  setSessions: (sessions) => set({ sessions }),
  clearMessages: () => set({ messages: [] }),
}));
