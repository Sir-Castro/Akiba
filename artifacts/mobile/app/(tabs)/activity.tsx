import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import type { Notification } from "@/types";

const NOTIF_META: Record<
  Notification["type"],
  { icon: keyof typeof Feather.glyphMap; color: string }
> = {
  contribution_due: { icon: "clock", color: "#F5A623" },
  loan_approved: { icon: "check-circle", color: "#00843D" },
  loan_rejected: { icon: "x-circle", color: "#E53E3E" },
  vote_started: { icon: "check-square", color: "#1a73e8" },
  member_joined: { icon: "user-plus", color: "#6200ea" },
  general: { icon: "bell", color: "#6B7C6E" },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function ActivityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notifications, markNotificationsRead, unreadCount } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 44) : insets.top;

  useEffect(() => {
    const timer = setTimeout(markNotificationsRead, 1000);
    return () => clearTimeout(timer);
  }, [markNotificationsRead]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Activity</Text>
        {unreadCount > 0 && (
          <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.unreadCount}>{unreadCount} new</Text>
          </View>
        )}
      </View>

      {notifications.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="bell-off" size={48} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>All caught up</Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            No notifications yet. Activity from your groups will appear here.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
          showsVerticalScrollIndicator={false}
        >
          {notifications.map((notif) => {
            const meta = NOTIF_META[notif.type];
            return (
              <TouchableOpacity
                key={notif.id}
                style={[
                  styles.notifCard,
                  {
                    backgroundColor: notif.read ? colors.card : colors.secondary,
                    borderColor: notif.read ? colors.border : colors.primary + "30",
                  },
                ]}
                onPress={() => {
                  if (notif.groupId) router.push(`/group/${notif.groupId}`);
                }}
                activeOpacity={notif.groupId ? 0.75 : 1}
              >
                <View style={[styles.iconCircle, { backgroundColor: meta.color + "18" }]}>
                  <Feather name={meta.icon} size={18} color={meta.color} />
                </View>
                <View style={styles.content}>
                  <View style={styles.topRow}>
                    <Text style={[styles.notifTitle, { color: colors.foreground }]} numberOfLines={1}>
                      {notif.title}
                    </Text>
                    {!notif.read && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
                  </View>
                  <Text style={[styles.notifMsg, { color: colors.mutedForeground }]} numberOfLines={2}>
                    {notif.message}
                  </Text>
                  <Text style={[styles.time, { color: colors.mutedForeground }]}>
                    {timeAgo(notif.date)}
                  </Text>
                </View>
                {notif.groupId && (
                  <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  unreadBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  unreadCount: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 32,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  emptyDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  list: { padding: 12, gap: 8 },
  notifCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flex: 1 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  notifTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  notifMsg: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 4 },
  time: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
