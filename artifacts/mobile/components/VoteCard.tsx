import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Vote } from "@/types";

function daysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

interface Props {
  vote: Vote;
  userId: string;
  onVote: (optionId: string) => void;
}

export default function VoteCard({ vote, userId, onVote }: Props) {
  const colors = useColors();
  const totalVotes = vote.options.reduce((s, o) => s + o.votes.length, 0);
  const userVoted = vote.options.some((o) => o.votes.includes(userId));
  const deadline = daysUntil(vote.deadline);
  const isActive = vote.status === "active";

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Feather name="check-square" size={16} color={isActive ? colors.primary : colors.mutedForeground} />
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
            {vote.title}
          </Text>
        </View>
        {isActive && (
          <View style={[styles.deadlineBadge, { backgroundColor: deadline <= 1 ? "#FFF8EC" : colors.secondary }]}>
            <Text style={[styles.deadlineText, { color: deadline <= 1 ? colors.warning : colors.primary }]}>
              {deadline === 0 ? "Ends today" : `${deadline}d left`}
            </Text>
          </View>
        )}
      </View>

      {vote.description ? (
        <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>
          {vote.description}
        </Text>
      ) : null}

      <View style={styles.options}>
        {vote.options.map((option) => {
          const pct = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
          const selected = option.votes.includes(userId);

          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.option,
                {
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.secondary : colors.card,
                },
              ]}
              onPress={() => isActive && !userVoted && onVote(option.id)}
              disabled={!isActive || userVoted}
              activeOpacity={0.7}
            >
              <View style={styles.optionContent}>
                <Text style={[styles.optionText, { color: selected ? colors.primary : colors.foreground }]}>
                  {option.text}
                </Text>
                {(userVoted || !isActive) && (
                  <Text style={[styles.pct, { color: colors.mutedForeground }]}>
                    {Math.round(pct)}%
                  </Text>
                )}
              </View>
              {(userVoted || !isActive) && (
                <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { backgroundColor: selected ? colors.primary : colors.border, width: `${pct}%` },
                    ]}
                  />
                </View>
              )}
              {selected && isActive && (
                <Feather name="check-circle" size={16} color={colors.primary} style={styles.checkIcon} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.votes, { color: colors.mutedForeground }]}>
        {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
        {!userVoted && isActive ? " · Tap to vote" : ""}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 6,
  },
  titleRow: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  deadlineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  deadlineText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  desc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
  },
  options: {
    gap: 6,
    marginBottom: 8,
  },
  option: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 10,
    overflow: "hidden",
  },
  optionContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  pct: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  progressBg: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 6,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  checkIcon: {
    position: "absolute",
    right: 10,
    top: 10,
  },
  votes: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
