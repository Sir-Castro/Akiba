import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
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

function formatCurrency(n: number) {
  return `KSh ${n.toLocaleString()}`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-KE", { month: "short", day: "numeric" });
}

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, groups, wallet, notifications, unreadCount } = useApp();

  const totalGroupBalance = groups.reduce((s, g) => s + g.balance, 0);
  const upcomingContributions = groups.filter((g) => {
    const days = Math.ceil((new Date(g.nextContributionDate).getTime() - Date.now()) / 86400000);
    return days <= 7;
  });
  const recentTx = wallet.transactions.slice(0, 4);
  const pendingLoans = groups.flatMap((g) => g.loans.filter((l) => l.status === "pending"));

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 44) : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 100 : 100 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[colors.primary, "#005C2A"]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.userName}>{user.name.split(" ")[0]} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => router.push("/(tabs)/activity")}
          >
            <Feather name="bell" size={22} color="#fff" />
            {unreadCount > 0 && (
              <View style={styles.notifDot}>
                <Text style={styles.notifCount}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>Wallet Balance</Text>
          <Text style={styles.walletBalance}>{formatCurrency(wallet.balance)}</Text>
          <View style={styles.walletActions}>
            <TouchableOpacity
              style={styles.walletActionBtn}
              onPress={() => router.push("/(tabs)/wallet")}
            >
              <Feather name="arrow-down" size={16} color={colors.primary} />
              <Text style={[styles.walletActionText, { color: colors.primary }]}>Add Money</Text>
            </TouchableOpacity>
            <View style={[styles.walletDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              style={styles.walletActionBtn}
              onPress={() => router.push("/(tabs)/wallet")}
            >
              <Feather name="arrow-up" size={16} color={colors.primary} />
              <Text style={[styles.walletActionText, { color: colors.primary }]}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        <View style={styles.statRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={20} color={colors.primary} />
            <Text style={[styles.statVal, { color: colors.foreground }]}>{groups.length}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Groups</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="trending-up" size={20} color={colors.accent} />
            <Text style={[styles.statVal, { color: colors.foreground }]}>{formatCurrency(totalGroupBalance)}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Total Savings</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="credit-card" size={20} color="#1a73e8" />
            <Text style={[styles.statVal, { color: colors.foreground }]}>{pendingLoans.length}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Pending Loans</Text>
          </View>
        </View>

        {upcomingContributions.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Upcoming Contributions</Text>
            {upcomingContributions.map((g) => {
              const days = Math.ceil((new Date(g.nextContributionDate).getTime() - Date.now()) / 86400000);
              return (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.reminderCard, { backgroundColor: colors.card, borderColor: g.color + "40" }]}
                  onPress={() => router.push(`/group/${g.id}`)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.reminderDot, { backgroundColor: g.color }]} />
                  <View style={styles.reminderInfo}>
                    <Text style={[styles.reminderGroup, { color: colors.foreground }]}>{g.name}</Text>
                    <Text style={[styles.reminderDate, { color: colors.mutedForeground }]}>
                      Due {days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`} · {formatDate(g.nextContributionDate)}
                    </Text>
                  </View>
                  <Text style={[styles.reminderAmount, { color: days <= 1 ? colors.warning : colors.primary }]}>
                    {formatCurrency(g.contributionAmount)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Groups</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/groups")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>
        {groups.slice(0, 2).map((g) => (
          <TouchableOpacity
            key={g.id}
            style={[styles.groupRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push(`/group/${g.id}`)}
            activeOpacity={0.75}
          >
            <View style={[styles.groupIcon, { backgroundColor: g.color }]}>
              <Feather name="users" size={18} color="#fff" />
            </View>
            <View style={styles.groupInfo}>
              <Text style={[styles.groupName, { color: colors.foreground }]}>{g.name}</Text>
              <Text style={[styles.groupMembers, { color: colors.mutedForeground }]}>
                {g.members.length} members · {g.frequency}
              </Text>
            </View>
            <View style={styles.groupRight}>
              <Text style={[styles.groupBalance, { color: colors.foreground }]}>
                {formatCurrency(g.balance)}
              </Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </View>
          </TouchableOpacity>
        ))}

        {recentTx.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Activity</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/wallet")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </TouchableOpacity>
            </View>
            {recentTx.map((tx) => (
              <View key={tx.id} style={[styles.txRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.txIcon, { backgroundColor: ["deposit", "loan_disbursement", "received"].includes(tx.type) ? colors.primary + "15" : colors.muted }]}>
                  <Feather
                    name={tx.type === "deposit" || tx.type === "received" || tx.type === "loan_disbursement" ? "arrow-down-circle" : "arrow-up-circle"}
                    size={16}
                    color={["deposit", "loan_disbursement", "received"].includes(tx.type) ? colors.primary : colors.mutedForeground}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={[styles.txDesc, { color: colors.foreground }]} numberOfLines={1}>{tx.description}</Text>
                  <Text style={[styles.txDate, { color: colors.mutedForeground }]}>
                    {new Date(tx.date).toLocaleDateString("en-KE", { month: "short", day: "numeric" })}
                  </Text>
                </View>
                <Text style={[styles.txAmount, { color: ["deposit", "loan_disbursement", "received"].includes(tx.type) ? colors.success : colors.foreground }]}>
                  {["deposit", "loan_disbursement", "received"].includes(tx.type) ? "+" : "−"}KSh {tx.amount.toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  userName: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#F5A623",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#00843D",
  },
  notifCount: {
    color: "#fff",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
  walletCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
  },
  walletLabel: {
    color: "#6B7C6E",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  walletBalance: {
    color: "#0D1B2A",
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
    marginBottom: 14,
  },
  walletActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#E6F4EE",
  },
  walletDivider: {
    width: 10,
  },
  walletActionText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    padding: 16,
    marginTop: -16,
  },
  statRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  statVal: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  statLbl: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 10,
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 8,
    gap: 10,
  },
  reminderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  reminderInfo: { flex: 1 },
  reminderGroup: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  reminderDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  reminderAmount: { fontSize: 14, fontFamily: "Inter_700Bold" },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  groupIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  groupInfo: { flex: 1 },
  groupName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  groupMembers: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  groupRight: { flexDirection: "row", alignItems: "center", gap: 4 },
  groupBalance: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 13, fontFamily: "Inter_500Medium" },
  txDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  txAmount: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
