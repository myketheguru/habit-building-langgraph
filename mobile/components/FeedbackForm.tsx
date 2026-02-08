import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { COLORS, SERVICE_OPTIONS } from "../constants/config";
import { submitFeedback } from "../services/api";

export default function FeedbackForm() {
  const [name, setName] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState(SERVICE_OPTIONS[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !feedbackText.trim()) {
      Alert.alert("Missing Fields", "Please fill in your name and feedback.");
      return;
    }

    setLoading(true);
    try {
      await submitFeedback({
        name: name.trim(),
        feedback_text: feedbackText.trim(),
        service_needed: serviceNeeded,
      });
      Alert.alert("Thank You!", "Your feedback has been submitted.");
      setName("");
      setFeedbackText("");
      setServiceNeeded(SERVICE_OPTIONS[0]);
    } catch {
      Alert.alert("Error", "Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        placeholderTextColor={COLORS.textSecondary}
      />

      {name.trim() ? (
        <Text style={styles.greeting}>
          Hello {name.trim()}, what question or feedback do you have?
        </Text>
      ) : null}

      <Text style={styles.label}>Your Feedback</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={feedbackText}
        onChangeText={setFeedbackText}
        placeholder="Tell us what you think..."
        placeholderTextColor={COLORS.textSecondary}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <Text style={styles.label}>What kind of service do you need?</Text>
      <View style={styles.options}>
        {SERVICE_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.option,
              serviceNeeded === option && styles.optionSelected,
            ]}
            onPress={() => setServiceNeeded(option)}
          >
            <Text
              style={[
                styles.optionText,
                serviceNeeded === option && styles.optionTextSelected,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.surface} />
        ) : (
          <Text style={styles.submitText}>Submit</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 16,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontStyle: "italic",
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 100,
  },
  options: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  optionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  optionTextSelected: {
    color: COLORS.surface,
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.primaryLight,
  },
  submitText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: "700",
  },
});
