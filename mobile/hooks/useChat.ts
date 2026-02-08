import { useState, useCallback } from "react";
import { useChatStore } from "../stores/chatStore";
import { streamChat } from "../services/chat";

export function useChat() {
  const {
    sessionId,
    messages,
    addMessage,
    updateLastAIMessage,
  } = useChatStore();

  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || !sessionId || isStreaming) return;

      setError(null);

      // Add user message
      addMessage({ role: "human", content: text });

      // Add placeholder AI message
      addMessage({ role: "ai", content: "" });

      setIsStreaming(true);
      let accumulated = "";

      await streamChat(sessionId, text, {
        onToken: (content) => {
          accumulated += content;
          updateLastAIMessage(accumulated);
        },
        onDone: () => {
          setIsStreaming(false);
        },
        onError: (err) => {
          setError(err);
          setIsStreaming(false);
          // Update the AI message to show the error
          updateLastAIMessage("Sorry, something went wrong. Please try again.");
        },
      });
    },
    [sessionId, isStreaming, addMessage, updateLastAIMessage]
  );

  return { messages, isStreaming, error, sendMessage };
}
