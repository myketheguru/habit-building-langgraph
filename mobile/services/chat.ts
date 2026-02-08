import { API_BASE_URL } from "../constants/config";
import type { SSEEvent } from "../types";

/**
 * Stream chat response via SSE using fetch + ReadableStream.
 * Calls onToken for each token event, onDone when complete, onError on failure.
 */
export async function streamChat(
  sessionId: string,
  message: string,
  callbacks: {
    onToken: (content: string) => void;
    onDone: (fullContent: string) => void;
    onError: (error: string) => void;
  }
): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, message }),
    });

    if (!res.ok) {
      const text = await res.text();
      callbacks.onError(`API error ${res.status}: ${text}`);
      return;
    }

    const reader = res.body?.getReader();
    if (!reader) {
      callbacks.onError("No response body");
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      // Keep the last potentially incomplete line in the buffer
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;

        try {
          const event: SSEEvent = JSON.parse(trimmed.slice(6));
          switch (event.type) {
            case "token":
              callbacks.onToken(event.content);
              break;
            case "done":
              callbacks.onDone(event.content);
              return;
            case "error":
              callbacks.onError(event.content);
              return;
          }
        } catch {
          // Skip malformed JSON lines
        }
      }
    }
  } catch (err) {
    callbacks.onError(err instanceof Error ? err.message : "Network error");
  }
}
