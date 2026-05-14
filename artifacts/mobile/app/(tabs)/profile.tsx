import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const AVATAR_COLORS = ["#00843D", "#1a73e8", "#e8710a", "#c2185b", "#6200ea"];

function getAvatarColor(name: string): string {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, groups, wallet, updateProfile } = useApp();
  const [editModal, setEditModal] = useState(false);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 44) : insets.top;

  const totalContributed = groups.reduce(
    (s, g) => s + (g.members.find((m) => m.id === user.id)?.totalContributed ?? 0),
    0
  );
  const activeLoans = groups.flatMap((g) => g.loans.filter((l) => l.memberId === user.id && l.status === "approved")).length;

  function handleSave() {
    if (!name.trim()) return;
    updateProfile(name.trim(), phone.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditModal(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        <TouchableOpacity onPress={() => { setName(user.name); setPhone(user.phone); setEditModal(true); }}>
          <Feather name="edit-2" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: Platform.OS === "web" ? 120 : 100 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: getAvatarColor(user.name) }]}>
            <Text style={styles.initials}>{getInitials(user.name)}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
          <Text style={[styles.userPhone, { color: colors.mutedForeground }]}>{user.phone}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.primary }]}>{groups.length}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Groups</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.primary }]}>KSh {totalContributed.toLocaleString()}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Contributed</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.primary }]}>{activeLoans}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Active Loans</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Account</Text>
          {[
            { icon: "user" as const, label: "Full Name", value: user.name },
            { icon: "phone" as const, label: "Phone Number", value: user.phone },
            { icon: "mail" as const, label: "Wallet Balance", value: `KSh ${wallet.balance.toLocaleString()}` },
          ].map((item, i, arr) => (
            <View key={item.label} style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: i < arr.length - 1 ? 1 : 0 }]}>
              <View style={[styles.rowIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={item.icon} size={16} color={colors.primary} />
              </View>
              <View style={styles.rowInfo}>
                <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                <Text style={[styles.rowValue, { color: colors.foreground }]}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>M-PESA Settings</Text>
          {[
            { icon: "smartphone" as const, label: "M-PESA Number", value: user.phone },
            { icon: "shield" as const, label: "Safaricom Account", value: "Not linked" },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: i < arr.length - 1 ? 1 : 0 }]}
              onPress={() => Alert.alert("M-PESA", "M-PESA integration requires Safaricom API credentials. Please configure your API keys to enable real transactions.")}
            >
              <View style={[styles.rowIcon, { backgroundColor: "#E6F4EE" }]}>
                <Feather name={item.icon} size={16} color={colors.primary} />
              </View>
              <View style={styles.rowInfo}>
                <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                <Text style={[styles.rowValue, { color: colors.foreground }]}>{item.value}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Groups Summary</Text>
          {groups.length === 0 ? (
            <Text style={[styles.noGroups, { color: colors.mutedForeground }]}>No groups joined yet</Text>
          ) : (
            groups.map((g, i) => (
              <View key={g.id} style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: i < groups.length - 1 ? 1 : 0 }]}>
                <View style={[styles.rowIcon, { backgroundColor: g.color + "20" }]}>
                  <Feather name="users" size={16} color={g.color} />
                </View>
                <View style={styles.rowInfo}>
                  <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{g.name}</Text>
                  <Text style={[styles.rowValue, { color: colors.foreground }]}>
                    {g.members.find((m) => m.id === user.id)?.role === "admin" ? "Admin" : "Member"} ·{" "}
                    KSh {(g.members.find((m) => m.id === user.id)?.totalContributed ?? 0).toLocaleString()} contributed
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={editModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setEditModal(false)}>
                <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Edit Profile</Text>
              <TouchableOpacity onPress={handleSave}>
                <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Full Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
                placeholderTextColor={colors.mutedForeground}
              />
              <Text style={[styles.inputLabel, { color: colors.foreground }]}>Phone Number</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={phone}
                onChangeText={setPhone}
                placeholder="+254 7XX XXX XXX"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  body: { padding: 16, gap: 14 },
  avatarSection: { alignItems: "center", paddingVertical: 16, gap: 6 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold" },
  userName: { fontSize: 20, fontFamily: "Inter_700Bold", marginTop: 4 },
  userPhone: { fontSize: 14, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", gap: 8 },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  statVal: { fontSize: 14, fontFamily: "Inter_700Bold", textAlign: "center" },
  statLbl: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  rowValue: { fontSize: 14, fontFamily: "Inter_500Medium", marginTop: 1 },
  noGroups: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 8 },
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
  cancelText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  saveText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalBody: { padding: 20, gap: 6 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});
