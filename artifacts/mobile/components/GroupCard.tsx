import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Group } from "@/types";

function formatCurrency(n: number) {
  return `KSh ${n.toLocaleString()}`;
}

function getDaysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

interface Props {
  group: Group;
  onPress: () => void;
}

export default function GroupCard({ group, onPress }: Props) {
  const colors = useColors();
  const daysUntil = getDaysUntil(group.nextContributionDate);
  const isUrgent = daysUntil <= 3;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.colorBar, { backgroundColor: group.color }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.iconCircle, { backgroundColor: group.color + "18" }]}>
            <Feather name="users" size={18} color={group.color} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{group.name}</Text>
            <Text style={[styles.members, { color: colors.mutedForeground }]}>
              {group.members.length} members
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {formatCurrency(group.balance)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Balance</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {formatCurrency(group.contributionAmount)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {group.frequency === "weekly" ? "Weekly" : group.frequency === "biweekly" ? "Biweekly" : "Monthly"}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text
              style={[
                styles.statValue,
                { color: isUrgent ? colors.warning : colors.foreground },
              ]}
            >
              {daysUntil === 0 ? "Today" : `${daysUntil}d`}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Next due</Text>
          </View>
        </View>

        {isUrgent && (
          <View style={[styles.urgentBadge, { backgroundColor: colors.warning + "18" }]}>
            <Feather name="clock" size={12} color={colors.warning} />
            <Text style={[styles.urgentText, { color: colors.warning }]}>
              Contribution due {daysUntil === 0 ? "today" : `in ${daysUntil} day${daysUntil === 1 ? "" : "s"}`}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  colorBar: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  members: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  urgentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  urgentText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
