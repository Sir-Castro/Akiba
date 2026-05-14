import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LoanCard from "@/components/LoanCard";
import MemberCard from "@/components/MemberCard";
import VoteCard from "@/components/VoteCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type Tab = "overview" | "members" | "loans" | "votes";

const TABS: { id: Tab; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "members", label: "Members", icon: "users" },
  { id: "loans", label: "Loans", icon: "credit-card" },
  { id: "votes", label: "Votes", icon: "check-square" },
];

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    user, groups, wallet,
    makeContribution, requestLoan, approveLoan, rejectLoan, repayLoan,
    createVote, castVote, addMember, removeMember,
  } = useApp();

  const group = groups.find((g) => g.id === id);
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const [contributeModal, setContributeModal] = useState(false);
  const [loanModal, setLoanModal] = useState(false);
  const [voteModal, setVoteModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [repayModal, setRepayModal] = useState<string | null>(null);

  const [loanAmount, setLoanAmount] = useState("");
  const [loanPurpose, setLoanPurpose] = useState("");
  const [repayAmount, setRepayAmount] = useState("");
  const [voteTitle, setVoteTitle] = useState("");
  const [voteDesc, setVoteDesc] = useState("");
  const [voteDeadlineDays, setVoteDeadlineDays] = useState("7");
  const [voteOptions, setVoteOptions] = useState(["", ""]);
  const [memberName, setMemberName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 44) : insets.top;

  if (!group) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad + 8 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={48} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.foreground }]}>Group not found</Text>
        </View>
      </View>
    );
  }

  const isAdmin = group.members.find((m) => m.id === user.id)?.role === "admin";
  const myContributions = group.contributions.filter((c) => c.memberId === user.id);
  const totalGroupContributed = group.contributions.filter((c) => c.status === "paid").reduce((s, c) => s + c.amount, 0);
  const myLoan = group.loans.find((l) => l.memberId === user.id && l.status === "approved");

  function handleContribute() {
    if (wallet.balance < group.contributionAmount) {
      Alert.alert("Insufficient Funds", `You need KSh ${group.contributionAmount.toLocaleString()} in your wallet.`);
      return;
    }
    Alert.alert(
      "Confirm Contribution",
      `Pay KSh ${group.contributionAmount.toLocaleString()} to ${group.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            makeContribution(group.id, group.contributionAmount);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setContributeModal(false);
          },
        },
      ]
    );
  }

  function handleRequestLoan() {
    const val = parseFloat(loanAmount);
    if (!val || val <= 0) { Alert.alert("Invalid amount"); return; }
    if (!loanPurpose.trim()) { Alert.alert("Please state the loan purpose"); return; }
    requestLoan(group.id, val, loanPurpose.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoanModal(false);
    setLoanAmount(""); setLoanPurpose("");
  }

  function handleCreateVote() {
    const validOptions = voteOptions.filter((o) => o.trim());
    if (!voteTitle.trim()) { Alert.alert("Please enter a vote title"); return; }
    if (validOptions.length < 2) { Alert.alert("Please add at least 2 options"); return; }
    const days = parseInt(voteDeadlineDays) || 7;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days);
    createVote(group.id, voteTitle.trim(), voteDesc.trim(), validOptions, deadline.toISOString());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setVoteModal(false);
    setVoteTitle(""); setVoteDesc(""); setVoteOptions(["", ""]); setVoteDeadlineDays("7");
  }

  function handleAddMember() {
    if (!memberName.trim() || !memberPhone.trim()) { Alert.alert("Please fill in all fields"); return; }
    addMember(group.id, { name: memberName.trim(), phone: memberPhone.trim(), role: "member" });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setMemberModal(false);
    setMemberName(""); setMemberPhone("");
  }

  function handleRepay() {
    if (!repayModal) return;
    const val = parseFloat(repayAmount);
    if (!val || val <= 0) { Alert.alert("Invalid amount"); return; }
    repayLoan(group.id, repayModal, val);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRepayModal(null);
    setRepayAmount("");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 4, backgroundColor: group.color }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn2} onPress={() => router.back()}>
            <Feather name="arrow-left" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.groupName} numberOfLines={1}>{group.name}</Text>
            <Text style={styles.groupDesc} numberOfLines={1}>{group.description || `${group.members.length} members`}</Text>
          </View>
        </View>
        <View style={styles.headerStats}>
          <View style={styles.hStat}>
            <Text style={styles.hStatVal}>KSh {group.balance.toLocaleString()}</Text>
            <Text style={styles.hStatLbl}>Balance</Text>
          </View>
          <View style={styles.hStatDivider} />
          <View style={styles.hStat}>
            <Text style={styles.hStatVal}>{group.members.length}</Text>
            <Text style={styles.hStatLbl}>Members</Text>
          </View>
          <View style={styles.hStatDivider} />
          <View style={styles.hStat}>
            <Text style={styles.hStatVal}>KSh {group.contributionAmount.toLocaleString()}</Text>
            <Text style={styles.hStatLbl}>{group.frequency}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabBtn, activeTab === tab.id && { borderBottomColor: group.color, borderBottomWidth: 2 }]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabLabel, { color: activeTab === tab.id ? group.color : colors.mutedForeground }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "overview" && (
          <View style={styles.section}>
            <View style={styles.quickActions}>
              <TouchableOpacity
                style={[styles.qaBtn, { backgroundColor: group.color }]}
                onPress={handleContribute}
              >
                <Feather name="arrow-up-circle" size={20} color="#fff" />
                <Text style={styles.qaBtnText}>Contribute</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.qaBtn, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
                onPress={() => setLoanModal(true)}
              >
                <Feather name="credit-card" size={20} color={colors.foreground} />
                <Text style={[styles.qaBtnText, { color: colors.foreground }]}>Request Loan</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.infoTitle, { color: colors.foreground }]}>Group Stats</Text>
              {[
                { label: "Total Contributions", value: `KSh ${totalGroupContributed.toLocaleString()}` },
                { label: "Your Contributions", value: `KSh ${myContributions.filter((c) => c.status === "paid").reduce((s, c) => s + c.amount, 0).toLocaleString()}` },
                { label: "Active Loans", value: String(group.loans.filter((l) => l.status === "approved").length) },
                { label: "Open Votes", value: String(group.votes.filter((v) => v.status === "active").length) },
              ].map((item) => (
                <View key={item.label} style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>{item.value}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Contributions</Text>
            {group.contributions.slice(0, 5).map((c) => (
              <View key={c.id} style={[styles.contribRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.contribDot, { backgroundColor: c.status === "paid" ? colors.success : c.status === "pending" ? colors.warning : colors.destructive }]} />
                <View style={styles.contribInfo}>
                  <Text style={[styles.contribName, { color: colors.foreground }]}>{c.memberName}</Text>
                  <Text style={[styles.contribDate, { color: colors.mutedForeground }]}>
                    {new Date(c.date).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
                  </Text>
                </View>
                <View style={styles.contribRight}>
                  <Text style={[styles.contribAmount, { color: colors.foreground }]}>
                    KSh {c.amount.toLocaleString()}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: c.status === "paid" ? "#E6F4EE" : c.status === "pending" ? "#FFF8EC" : "#FEF2F2" }]}>
                    <Text style={[styles.statusText, { color: c.status === "paid" ? colors.success : c.status === "pending" ? colors.warning : colors.destructive }]}>
                      {c.status}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === "members" && (
          <View style={styles.section}>
            {isAdmin && (
              <TouchableOpacity
                style={[styles.addMemberBtn, { borderColor: group.color }]}
                onPress={() => setMemberModal(true)}
              >
                <Feather name="user-plus" size={16} color={group.color} />
                <Text style={[styles.addMemberText, { color: group.color }]}>Add Member</Text>
              </TouchableOpacity>
            )}
            {group.members.map((m) => (
              <MemberCard
                key={m.id}
                member={m}
                isAdmin={isAdmin}
                isCurrentUser={m.id === user.id}
                onRemove={() =>
                  Alert.alert("Remove Member", `Remove ${m.name} from this group?`, [
                    { text: "Cancel", style: "cancel" },
                    { text: "Remove", style: "destructive", onPress: () => removeMember(group.id, m.id) },
                  ])
                }
              />
            ))}
          </View>
        )}

        {activeTab === "loans" && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.addMemberBtn, { borderColor: group.color }]}
              onPress={() => setLoanModal(true)}
            >
              <Feather name="plus" size={16} color={group.color} />
              <Text style={[styles.addMemberText, { color: group.color }]}>Request Loan</Text>
            </TouchableOpacity>
            {group.loans.length === 0 ? (
              <View style={styles.emptySection}>
                <Feather name="credit-card" size={36} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No loan requests yet</Text>
              </View>
            ) : (
              group.loans.map((loan) => (
                <LoanCard
                  key={loan.id}
                  loan={loan}
                  isAdmin={isAdmin}
                  isOwn={loan.memberId === user.id}
                  onApprove={() =>
                    Alert.alert("Approve Loan", `Approve KSh ${loan.amount.toLocaleString()} loan for ${loan.memberName}?`, [
                      { text: "Cancel", style: "cancel" },
                      { text: "Approve", onPress: () => { approveLoan(group.id, loan.id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } },
                    ])
                  }
                  onReject={() =>
                    Alert.alert("Reject Loan", `Reject this loan request?`, [
                      { text: "Cancel", style: "cancel" },
                      { text: "Reject", style: "destructive", onPress: () => { rejectLoan(group.id, loan.id); } },
                    ])
                  }
                  onRepay={() => { setRepayModal(loan.id); setRepayAmount(""); }}
                />
              ))
            )}
          </View>
        )}

        {activeTab === "votes" && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.addMemberBtn, { borderColor: group.color }]}
              onPress={() => setVoteModal(true)}
            >
              <Feather name="plus" size={16} color={group.color} />
              <Text style={[styles.addMemberText, { color: group.color }]}>Create Vote</Text>
            </TouchableOpacity>
            {group.votes.length === 0 ? (
              <View style={styles.emptySection}>
                <Feather name="check-square" size={36} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No votes yet</Text>
              </View>
            ) : (
              group.votes.map((vote) => (
                <VoteCard
                  key={vote.id}
                  vote={vote}
                  userId={user.id}
                  onVote={(optionId) => { castVote(group.id, vote.id, optionId); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                />
              ))
            )}
          </View>
        )}
      </ScrollView>

      <Modal visible={loanModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setLoanModal(false)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Request Loan</Text>
              <TouchableOpacity onPress={handleRequestLoan}>
                <Text style={[styles.saveText, { color: group.color }]}>Submit</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Loan Amount (KSh)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. 5000"
                placeholderTextColor={colors.mutedForeground}
                value={loanAmount}
                onChangeText={setLoanAmount}
                keyboardType="numeric"
              />
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Purpose</Text>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="What is this loan for?"
                placeholderTextColor={colors.mutedForeground}
                value={loanPurpose}
                onChangeText={setLoanPurpose}
                multiline
                numberOfLines={3}
              />
              <View style={[styles.infoBox, { backgroundColor: colors.secondary, borderColor: group.color + "40" }]}>
                <Feather name="info" size={14} color={group.color} />
                <Text style={[styles.infoBoxText, { color: group.color }]}>
                  5% interest rate applies. Group balance: KSh {group.balance.toLocaleString()}
                </Text>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={voteModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setVoteModal(false)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Create Vote</Text>
              <TouchableOpacity onPress={handleCreateVote}>
                <Text style={[styles.saveText, { color: group.color }]}>Create</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Vote Title *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. Should we increase contributions?"
                placeholderTextColor={colors.mutedForeground}
                value={voteTitle}
                onChangeText={setVoteTitle}
              />
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Description</Text>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="Provide more context (optional)"
                placeholderTextColor={colors.mutedForeground}
                value={voteDesc}
                onChangeText={setVoteDesc}
                multiline
                numberOfLines={2}
              />
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Options (min. 2)</Text>
              {voteOptions.map((opt, i) => (
                <View key={i} style={styles.optionRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                    placeholder={`Option ${i + 1}`}
                    placeholderTextColor={colors.mutedForeground}
                    value={opt}
                    onChangeText={(t) => {
                      const next = [...voteOptions];
                      next[i] = t;
                      setVoteOptions(next);
                    }}
                  />
                  {voteOptions.length > 2 && (
                    <TouchableOpacity onPress={() => setVoteOptions(voteOptions.filter((_, j) => j !== i))}>
                      <Feather name="minus-circle" size={20} color={colors.destructive} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              <TouchableOpacity
                style={[styles.addOptionBtn, { borderColor: group.color }]}
                onPress={() => setVoteOptions([...voteOptions, ""])}
              >
                <Feather name="plus" size={16} color={group.color} />
                <Text style={[styles.addOptionText, { color: group.color }]}>Add Option</Text>
              </TouchableOpacity>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Deadline (days from now)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="7"
                placeholderTextColor={colors.mutedForeground}
                value={voteDeadlineDays}
                onChangeText={setVoteDeadlineDays}
                keyboardType="numeric"
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={memberModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setMemberModal(false)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Member</Text>
              <TouchableOpacity onPress={handleAddMember}>
                <Text style={[styles.saveText, { color: group.color }]}>Add</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Full Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="Member's full name"
                placeholderTextColor={colors.mutedForeground}
                value={memberName}
                onChangeText={setMemberName}
              />
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Phone Number</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="+254 7XX XXX XXX"
                placeholderTextColor={colors.mutedForeground}
                value={memberPhone}
                onChangeText={setMemberPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={repayModal !== null} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setRepayModal(null)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Repay Loan</Text>
              <TouchableOpacity onPress={handleRepay}>
                <Text style={[styles.saveText, { color: group.color }]}>Pay</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Repayment Amount (KSh)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. 1000"
                placeholderTextColor={colors.mutedForeground}
                value={repayAmount}
                onChangeText={setRepayAmount}
                keyboardType="numeric"
                autoFocus
              />
              <Text style={[styles.balanceHint, { color: colors.mutedForeground }]}>
                Wallet balance: KSh {wallet.balance.toLocaleString()}
              </Text>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backBtn: { padding: 8 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  notFoundText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  backBtn2: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerInfo: { flex: 1 },
  groupName: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  groupDesc: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  headerStats: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 12, padding: 12 },
  hStat: { flex: 1, alignItems: "center" },
  hStatVal: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  hStatLbl: { color: "rgba(255,255,255,0.7)", fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  hStatDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)", marginHorizontal: 4 },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  body: { padding: 14 },
  section: { gap: 10 },
  quickActions: { flexDirection: "row", gap: 10, marginBottom: 4 },
  qaBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 12,
    borderRadius: 12,
  },
  qaBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  infoCard: { borderRadius: 14, borderWidth: 1, padding: 14 },
  infoTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1 },
  infoLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  contribRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  contribDot: { width: 10, height: 10, borderRadius: 5 },
  contribInfo: { flex: 1 },
  contribName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  contribDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  contribRight: { alignItems: "flex-end", gap: 4 },
  contribAmount: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  statusText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  addMemberBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  addMemberText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  emptySection: { alignItems: "center", paddingVertical: 32, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    paddingTop: 50,
  },
  modalTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  saveText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalBody: { padding: 20, gap: 4, paddingBottom: 40 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  textarea: { minHeight: 80, textAlignVertical: "top" },
  infoBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 8,
  },
  infoBoxText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  optionRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  addOptionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  addOptionText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  balanceHint: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
});
