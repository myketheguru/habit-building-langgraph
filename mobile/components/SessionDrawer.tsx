import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/config";
import type { SessionInfo } from "../types";

interface Props {
  visible: boolean;
  onClose: () => void;
  sessions: SessionInfo[];
  currentSessionId: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewChat: () => void;
}

export default function SessionDrawer({
  visible,
  onClose,
  sessions,
  currentSessionId,
  onSelect,
  onDelete,
  onNewChat,
}: Props) {
  const handleDelete = (session: SessionInfo) => {
    Alert.alert(
      "Delete Chat",
      `Delete "${session.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete(session.session_id),
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.drawer}>
          <View style={styles.header}>
            <Text style={styles.title}>Chat Sessions</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.newChatButton}
            onPress={() => {
              onNewChat();
              onClose();
            }}
          >
            <Ionicons name="add-circle-outline" size={20} color={COLORS.surface} />
            <Text style={styles.newChatText}>New Chat</Text>
          </TouchableOpacity>

          {sessions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="chatbubbles-outline"
                size={48}
                color={COLORS.textSecondary}
              />
              <Text style={styles.emptyText}>No chat sessions yet</Text>
            </View>
          ) : (
            <FlatList
              data={sessions}
              keyExtractor={(item) => item.session_id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.sessionItem,
                    item.session_id === currentSessionId &&
                      styles.sessionItemActive,
                  ]}
                  onPress={() => {
                    onSelect(item.session_id);
                    onClose();
                  }}
                >
                  <View style={styles.sessionInfo}>
                    <Ionicons
                      name="chatbubble-outline"
                      size={16}
                      color={
                        item.session_id === currentSessionId
                          ? COLORS.primary
                          : COLORS.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.sessionName,
                        item.session_id === currentSessionId &&
                          styles.sessionNameActive,
                      ]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDelete(item)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={COLORS.error}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  drawer: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
    paddingBottom: 34,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    marginBottom: 12,
  },
  newChatText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  sessionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sessionItemActive: {
    backgroundColor: "#EEF2FF",
  },
  sessionInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
    marginRight: 12,
  },
  sessionName: {
    fontSize: 15,
    color: COLORS.text,
    flex: 1,
  },
  sessionNameActive: {
    color: COLORS.primary,
    fontWeight: "600",
  },
});
