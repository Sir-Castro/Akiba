import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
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
import TransactionItem from "@/components/TransactionItem";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

export default function WalletScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { wallet, depositToWallet, withdrawFromWallet } = useApp();
  const [modalType, setModalType] = useState<"deposit" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("");

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 44) : insets.top;

  function handleConfirm() {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid amount.");
      return;
    }
    if (modalType === "deposit") {
      depositToWallet(val);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Deposit Successful", `KSh ${val.toLocaleString()} added to your wallet.`);
    } else {
      const success = withdrawFromWallet(val);
      if (!success) {
        Alert.alert("Insufficient Funds", "You don't have enough balance.");
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Withdrawal Successful", `KSh ${val.toLocaleString()} sent to M-PESA.`);
    }
    setModalType(null);
    setAmount("");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary, "#005C2A"]}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
        <Text style={styles.headerTitle}>Wallet</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>KSh {wallet.balance.toLocaleString()}</Text>
          <Text style={styles.mpesaNote}>Linked to M-PESA</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: "#fff" }]}
              onPress={() => { setModalType("deposit"); setAmount(""); }}
            >
              <Feather name="arrow-down-circle" size={20} color={colors.primary} />
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>Add Money</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: "rgba(255,255,255,0.15)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)" }]}
              onPress={() => { setModalType("withdraw"); setAmount(""); }}
            >
              <Feather name="arrow-up-circle" size={20} color="#fff" />
              <Text style={[styles.actionBtnText, { color: "#fff" }]}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.mpesaCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.mpesaIcon}>
            <Feather name="smartphone" size={22} color={colors.primary} />
          </View>
          <View style={styles.mpesaInfo}>
            <Text style={[styles.mpesaTitle, { color: colors.foreground }]}>M-PESA Integration</Text>
            <Text style={[styles.mpesaDesc, { color: colors.mutedForeground }]}>
              Connect Safaricom M-PESA to enable real deposits and withdrawals.
            </Text>
          </View>
          <View style={[styles.mpesaBadge, { backgroundColor: "#FFF8EC" }]}>
            <Text style={[styles.mpesaBadgeText, { color: colors.warning }]}>Setup</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Transaction History</Text>

        {wallet.transactions.length === 0 ? (
          <View style={styles.emptyTx}>
            <Feather name="inbox" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No transactions yet</Text>
          </View>
        ) : (
          <View style={[styles.txList, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {wallet.transactions.map((tx) => (
              <TransactionItem key={tx.id} transaction={tx} />
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={modalType !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalType(null)}
      >
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setModalType(null)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                {modalType === "deposit" ? "Add Money" : "Withdraw to M-PESA"}
              </Text>
              <View style={{ width: 22 }} />
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.modalLabel, { color: colors.foreground }]}>Enter Amount (KSh)</Text>
              <TextInput
                style={[styles.amountInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                autoFocus
              />
              {modalType === "withdraw" && (
                <Text style={[styles.balanceHint, { color: colors.mutedForeground }]}>
                  Available: KSh {wallet.balance.toLocaleString()}
                </Text>
              )}
              <Text style={[styles.quickLabel, { color: colors.mutedForeground }]}>Quick amounts</Text>
              <View style={styles.quickRow}>
                {QUICK_AMOUNTS.map((q) => (
                  <TouchableOpacity
                    key={q}
                    style={[styles.quickBtn, { backgroundColor: amount === String(q) ? colors.primary : colors.card, borderColor: amount === String(q) ? colors.primary : colors.border }]}
                    onPress={() => setAmount(String(q))}
                  >
                    <Text style={[styles.quickText, { color: amount === String(q) ? "#fff" : colors.foreground }]}>
                      {q.toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
                onPress={handleConfirm}
              >
                <Text style={styles.confirmText}>
                  {modalType === "deposit" ? "Add Money" : "Withdraw"}
                </Text>
              </TouchableOpacity>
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
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  balanceCard: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  balanceAmount: {
    color: "#fff",
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
    marginBottom: 2,
  },
  mpesaNote: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginBottom: 14,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    padding: 16,
    gap: 12,
  },
  mpesaCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  mpesaIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E6F4EE",
    alignItems: "center",
    justifyContent: "center",
  },
  mpesaInfo: { flex: 1 },
  mpesaTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  mpesaDesc: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  mpesaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  mpesaBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptyTx: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  txList: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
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
  modalBody: { padding: 20, gap: 8 },
  modalLabel: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 6 },
  amountInput: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    textAlign: "center",
  },
  balanceHint: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  quickLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 },
  quickRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  quickBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  quickText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  confirmBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 16,
  },
  confirmText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
});
