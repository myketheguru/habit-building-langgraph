import { Platform } from "react-native";
import type { TeamMember, FAQ } from "../types";

// Use localhost for iOS simulator, 10.0.2.2 for Android emulator
// For physical devices, replace with your computer's LAN IP
const DEV_HOST = Platform.select({
  ios: "localhost",
  android: "10.0.2.2",
  default: "localhost",
});

export const API_BASE_URL = `http://${DEV_HOST}:8000`;

export const COLORS = {
  primary: "#4F46E5",
  primaryLight: "#818CF8",
  background: "#F9FAFB",
  surface: "#FFFFFF",
  text: "#111827",
  textSecondary: "#6B7280",
  border: "#E5E7EB",
  userBubble: "#4F46E5",
  aiBubble: "#F3F4F6",
  userBubbleText: "#FFFFFF",
  aiBubbleText: "#111827",
  error: "#EF4444",
  success: "#10B981",
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Ajay",
    description:
      "Super goal and detail oriented with a growth mindset. He also seems like a great guy and a good leader.",
  },
  {
    name: "Jayant",
    description:
      "Very hardworking and a great leader. Always tries to improve himself and needs to constantly be around people that push him to be better.",
  },
  {
    name: "Taylor",
    description:
      "Taylor is a goofball. But also super hardworking so you never really know what you get lol. But she's a team player and a good friend.",
  },
  {
    name: "Michael",
    description: "I can't talk about this guy.",
  },
];

export const FAQS: FAQ[] = [
  {
    question: "What is the pricing?",
    answer: "The pricing is $10/month.",
  },
  {
    question: "How do I cancel my subscription?",
    answer: "You can cancel your subscription in the settings page.",
  },
  {
    question: "What is your refund policy?",
    answer: "We offer a 30-day money-back guarantee.",
  },
];

export const SERVICE_OPTIONS = ["Marketing", "Engineering", "Consulting"];
