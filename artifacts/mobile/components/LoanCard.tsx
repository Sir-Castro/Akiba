import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Loan } from "@/types";

const STATUS_CONFIG = {
  pending: { color: "#F5A623", bg: "#FFF8EC", label: "Pending" },
  approved: { color: "#00843D", bg: "#E6F4EE", label: "Active" },
  rejected: { color: "#E53E3E", bg: "#FEF2F2", label: "Rejected" },
  repaid: { color: "#6B7C6E", bg: "#EFF3EF", label: "Repaid" },
};

interface Props {
  loan: Loan;
  isAdmin?: boolean;
  onApprove?: () => void;
  onReject?: () => void;
  onRepay?: () => void;
  isOwn?: boolean;
}

export default function LoanCard({ loan, isAdmin, onApprove, onReject, onRepay, isOwn }: Props) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[loan.status];
  const total = loan.amount * (1 + loan.interestRate / 100);
  const progress = loan.status === "approved" ? Math.min(loan.repaidAmount / total, 1) : 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.top}>
        <View>
          <Text style={[styles.name, { color: colors.foreground }]}>{loan.memberName}</Text>
          <Text style={[styles.purpose, { color: colors.mutedForeground }]} numberOfLines={1}>
            {loan.purpose}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
          <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      <View style={styles.amountRow}>
        <Text style={[styles.amount, { color: colors.foreground }]}>
          KSh {loan.amount.toLocaleString()}
        </Text>
        <Text style={[styles.interest, { color: colors.mutedForeground }]}>
          {loan.interestRate}% interest
        </Text>
      </View>

      {loan.status === "approved" && (
        <View style={styles.progressSection}>
          <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progress * 100}%` }]} />
          </View>
          <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
            KSh {loan.repaidAmount.toLocaleString()} of KSh {Math.round(total).toLocaleString()} repaid
          </Text>
        </View>
      )}

      {loan.status === "pending" && isAdmin && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.destructive }]} onPress={onReject}>
            <Feather name="x" size={14} color="#fff" />
            <Text style={styles.actionBtnText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={onApprove}>
            <Feather name="check" size={14} color="#fff" />
            <Text style={styles.actionBtnText}>Approve</Text>
          </TouchableOpacity>
        </View>
      )}

      {loan.status === "approved" && isOwn && progress < 1 && (
        <TouchableOpacity
          style={[styles.repayBtn, { borderColor: colors.primary }]}
          onPress={onRepay}
        >
          <Feather name="refresh-cw" size={14} color={colors.primary} />
          <Text style={[styles.repayText, { color: colors.primary }]}>Repay Loan</Text>
        </TouchableOpacity>
      )}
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
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  purpose: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    maxWidth: 200,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 8,
  },
  amount: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  interest: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  progressSection: {
    gap: 6,
    marginBottom: 8,
  },
  progressBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  repayBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  repayText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
