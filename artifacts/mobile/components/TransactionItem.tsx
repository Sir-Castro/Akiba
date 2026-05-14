import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { WalletTransaction } from "@/types";

const TX_META: Record<
  WalletTransaction["type"],
  { icon: keyof typeof Feather.glyphMap; label: string; direction: "in" | "out" }
> = {
  deposit: { icon: "arrow-down-circle", label: "Deposit", direction: "in" },
  withdrawal: { icon: "arrow-up-circle", label: "Withdrawal", direction: "out" },
  contribution: { icon: "users", label: "Contribution", direction: "out" },
  loan_disbursement: { icon: "credit-card", label: "Loan Disbursed", direction: "in" },
  loan_repayment: { icon: "refresh-cw", label: "Loan Repayment", direction: "out" },
  received: { icon: "gift", label: "Received", direction: "in" },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" });
}

interface Props {
  transaction: WalletTransaction;
}

export default function TransactionItem({ transaction }: Props) {
  const colors = useColors();
  const meta = TX_META[transaction.type];
  const isIn = meta.direction === "in";

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.iconCircle, { backgroundColor: isIn ? colors.primary + "15" : colors.muted }]}>
        <Feather name={meta.icon} size={18} color={isIn ? colors.primary : colors.mutedForeground} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.desc, { color: colors.foreground }]} numberOfLines={1}>
          {transaction.description}
        </Text>
        <Text style={[styles.date, { color: colors.mutedForeground }]}>{formatDate(transaction.date)}</Text>
      </View>
      <Text style={[styles.amount, { color: isIn ? colors.success : colors.foreground }]}>
        {isIn ? "+" : "−"}KSh {transaction.amount.toLocaleString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  desc: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  date: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  amount: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
