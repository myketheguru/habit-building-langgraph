import React from "react";
import { ScrollView, Text, StyleSheet } from "react-native";
import { COLORS, TEAM_MEMBERS } from "../constants/config";
import TeamMemberCard from "../components/TeamMemberCard";

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Meet the Team</Text>
      <Text style={styles.subheading}>
        The people behind the Habit Building Startup.
      </Text>
      {TEAM_MEMBERS.map((member) => (
        <TeamMemberCard key={member.name} member={member} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 4,
  },
  subheading: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
});
