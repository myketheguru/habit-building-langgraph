import { API_BASE_URL } from "../constants/config";
import type { SessionInfo, ChatMessage, FeedbackRequest } from "../types";

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function fetchSessions(): Promise<SessionInfo[]> {
  return apiFetch<SessionInfo[]>("/api/sessions");
}

export async function fetchMessages(
  sessionId: string
): Promise<ChatMessage[]> {
  return apiFetch<ChatMessage[]>(`/api/sessions/${sessionId}/messages`);
}

export async function deleteSession(
  sessionId: string
): Promise<{ success: boolean }> {
  return apiFetch("/api/sessions/" + sessionId, { method: "DELETE" });
}

export async function renameSession(
  sessionId: string,
  name: string
): Promise<{ success: boolean }> {
  return apiFetch("/api/sessions/" + sessionId, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export async function submitFeedback(
  data: FeedbackRequest
): Promise<{ success: boolean }> {
  return apiFetch("/api/feedback", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function healthCheck(): Promise<{ status: string }> {
  return apiFetch("/api/health");
}
