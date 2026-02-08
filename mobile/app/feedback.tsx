import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants/config";
import FeedbackForm from "../components/FeedbackForm";

export default function FeedbackScreen() {
  return (
    <View style={styles.container}>
      <FeedbackForm />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
