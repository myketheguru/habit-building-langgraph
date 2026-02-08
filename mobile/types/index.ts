export interface ChatMessage {
  role: "human" | "ai";
  content: string;
}

export interface SessionInfo {
  session_id: string;
  name: string;
}

export interface SSEEvent {
  type: "token" | "done" | "error";
  content: string;
}

export interface FeedbackRequest {
  name: string;
  feedback_text: string;
  service_needed: string;
}

export interface TeamMember {
  name: string;
  description: string;
}

export interface FAQ {
  question: string;
  answer: string;
}
