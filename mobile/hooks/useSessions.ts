import { useCallback } from "react";
import { useChatStore } from "../stores/chatStore";
import {
  fetchSessions,
  fetchMessages,
  deleteSession as apiDeleteSession,
} from "../services/api";
import * as Crypto from "expo-crypto";

export function useSessions() {
  const {
    sessions,
    sessionId,
    setSessions,
    setSessionId,
    setMessages,
    clearMessages,
  } = useChatStore();

  const loadSessions = useCallback(async () => {
    try {
      const data = await fetchSessions();
      setSessions(data);
    } catch {
      // Silently fail - sessions will be empty
    }
  }, [setSessions]);

  const switchSession = useCallback(
    async (id: string) => {
      setSessionId(id);
      try {
        const msgs = await fetchMessages(id);
        setMessages(msgs);
      } catch {
        setMessages([]);
      }
    },
    [setSessionId, setMessages]
  );

  const newChat = useCallback(() => {
    const id = Crypto.randomUUID();
    setSessionId(id);
    clearMessages();
  }, [setSessionId, clearMessages]);

  const removeSession = useCallback(
    async (id: string) => {
      try {
        await apiDeleteSession(id);
        await loadSessions();
        // If we deleted the current session, start a new chat
        if (id === sessionId) {
          newChat();
        }
      } catch {
        // Silently fail
      }
    },
    [sessionId, loadSessions, newChat]
  );

  return {
    sessions,
    sessionId,
    loadSessions,
    switchSession,
    newChat,
    removeSession,
  };
}
