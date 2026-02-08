import React, { useEffect, useRef, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { COLORS } from "../constants/config";
import ChatBubble from "../components/ChatBubble";
import ChatInput from "../components/ChatInput";
import SessionDrawer from "../components/SessionDrawer";
import { useChat } from "../hooks/useChat";
import { useSessions } from "../hooks/useSessions";
import type { ChatMessage } from "../types";

export default function ChatScreen() {
  const { messages, isStreaming, sendMessage } = useChat();
  const {
    sessions,
    sessionId,
    loadSessions,
    switchSession,
    newChat,
    removeSession,
  } = useSessions();

  const [drawerVisible, setDrawerVisible] = useState(false);
  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const navigation = useNavigation();

  // Initialize a new session on first mount
  useEffect(() => {
    if (!sessionId) {
      newChat();
    }
  }, []);

  // Load sessions when drawer opens
  useEffect(() => {
    if (drawerVisible) {
      loadSessions();
    }
  }, [drawerVisible, loadSessions]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // Set header right button for sessions drawer
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setDrawerVisible(true)}
          style={styles.headerButton}
        >
          <Ionicons name="menu" size={24} color={COLORS.surface} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {messages.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={64}
            color={COLORS.textSecondary}
          />
          <Text style={styles.emptyTitle}>Start a conversation</Text>
          <Text style={styles.emptySubtitle}>
            Ask me anything about our services, pricing, or features.
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => <ChatBubble message={item} />}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />
      )}

      <ChatInput onSend={sendMessage} disabled={isStreaming} />

      <SessionDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        sessions={sessions}
        currentSessionId={sessionId}
        onSelect={switchSession}
        onDelete={removeSession}
        onNewChat={newChat}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messageList: {
    paddingVertical: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  headerButton: {
    marginRight: 16,
    padding: 4,
  },
});
