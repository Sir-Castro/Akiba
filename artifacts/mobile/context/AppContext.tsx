import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  Contribution,
  Group,
  Loan,
  Member,
  Notification,
  User,
  Vote,
  VoteOption,
  Wallet,
  WalletTransaction,
} from "@/types";

const STORAGE_KEY = "chama_app_data_v1";

interface AppData {
  user: User;
  groups: Group[];
  wallet: Wallet;
  notifications: Notification[];
}

interface AppContextType {
  user: User;
  groups: Group[];
  wallet: Wallet;
  notifications: Notification[];
  unreadCount: number;
  addGroup: (group: Omit<Group, "id" | "createdAt" | "balance" | "contributions" | "loans" | "votes" | "members">) => void;
  addMember: (groupId: string, member: Omit<Member, "id" | "totalContributed" | "joinedAt">) => void;
  removeMember: (groupId: string, memberId: string) => void;
  makeContribution: (groupId: string, amount: number) => void;
  requestLoan: (groupId: string, amount: number, purpose: string) => void;
  approveLoan: (groupId: string, loanId: string) => void;
  rejectLoan: (groupId: string, loanId: string) => void;
  repayLoan: (groupId: string, loanId: string, amount: number) => void;
  createVote: (groupId: string, title: string, description: string, options: string[], deadline: string) => void;
  castVote: (groupId: string, voteId: string, optionId: string) => void;
  depositToWallet: (amount: number) => void;
  withdrawFromWallet: (amount: number) => boolean;
  markNotificationsRead: () => void;
  updateProfile: (name: string, phone: string) => void;
}

const defaultUser: User = {
  id: "u1",
  name: "James Mwangi",
  phone: "+254 712 345 678",
};

const GROUP_COLORS = ["#00843D", "#1a73e8", "#e8710a", "#c2185b", "#6200ea"];

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function createSeedData(): AppData {
  const user = defaultUser;

  const members1: Member[] = [
    { id: user.id, name: user.name, phone: user.phone, role: "admin", joinedAt: daysAgo(120), totalContributed: 12000 },
    { id: "m2", name: "Grace Wanjiku", phone: "+254 722 111 222", role: "member", joinedAt: daysAgo(110), totalContributed: 10000 },
    { id: "m3", name: "Peter Otieno", phone: "+254 733 222 333", role: "member", joinedAt: daysAgo(100), totalContributed: 8000 },
    { id: "m4", name: "Sarah Kamau", phone: "+254 711 333 444", role: "member", joinedAt: daysAgo(90), totalContributed: 10000 },
    { id: "m5", name: "David Njoroge", phone: "+254 742 444 555", role: "member", joinedAt: daysAgo(80), totalContributed: 6000 },
  ];

  const contributions1: Contribution[] = [
    { id: generateId(), memberId: user.id, memberName: user.name, groupId: "g1", amount: 2000, date: daysAgo(5), status: "paid" },
    { id: generateId(), memberId: "m2", memberName: "Grace Wanjiku", groupId: "g1", amount: 2000, date: daysAgo(5), status: "paid" },
    { id: generateId(), memberId: "m3", memberName: "Peter Otieno", groupId: "g1", amount: 2000, date: daysAgo(5), status: "paid" },
    { id: generateId(), memberId: "m4", memberName: "Sarah Kamau", groupId: "g1", amount: 2000, date: daysAgo(5), status: "paid" },
    { id: generateId(), memberId: "m5", memberName: "David Njoroge", groupId: "g1", amount: 2000, date: daysAgo(3), status: "pending" },
  ];

  const loans1: Loan[] = [
    { id: "l1", memberId: "m3", memberName: "Peter Otieno", groupId: "g1", amount: 5000, requestDate: daysAgo(10), status: "approved", purpose: "Medical expenses", repaidAmount: 1000, interestRate: 5 },
    { id: "l2", memberId: "m2", memberName: "Grace Wanjiku", groupId: "g1", amount: 3000, requestDate: daysAgo(2), status: "pending", purpose: "Business supplies", repaidAmount: 0, interestRate: 5 },
  ];

  const voteOptions1: VoteOption[] = [
    { id: "vo1", text: "Increase to KSh 3,000", votes: ["m2", "m4"] },
    { id: "vo2", text: "Keep at KSh 2,000", votes: [user.id, "m3"] },
    { id: "vo3", text: "Reduce to KSh 1,500", votes: ["m5"] },
  ];

  const votes1: Vote[] = [
    { id: "v1", groupId: "g1", title: "Monthly Contribution Amount", description: "Should we revise the monthly contribution amount for the next quarter?", options: voteOptions1, createdBy: "m2", deadline: daysFromNow(3), status: "active", createdAt: daysAgo(2) },
  ];

  const group1: Group = {
    id: "g1",
    name: "Familia Investment",
    description: "Family savings and investment group",
    members: members1,
    contributions: contributions1,
    contributionAmount: 2000,
    frequency: "monthly",
    nextContributionDate: daysFromNow(25),
    balance: 46000,
    loans: loans1,
    votes: votes1,
    createdAt: daysAgo(120),
    color: GROUP_COLORS[0],
  };

  const members2: Member[] = [
    { id: user.id, name: user.name, phone: user.phone, role: "member", joinedAt: daysAgo(60), totalContributed: 3000 },
    { id: "n1", name: "Ann Wambui", phone: "+254 728 555 666", role: "admin", joinedAt: daysAgo(80), totalContributed: 3000 },
    { id: "n2", name: "Mike Karanja", phone: "+254 715 666 777", role: "member", joinedAt: daysAgo(70), totalContributed: 3000 },
    { id: "n3", name: "Faith Ndegwa", phone: "+254 726 777 888", role: "member", joinedAt: daysAgo(60), totalContributed: 3000 },
  ];

  const group2: Group = {
    id: "g2",
    name: "Nairobi Hustlers",
    description: "Weekly savings for business growth",
    members: members2,
    contributions: [
      { id: generateId(), memberId: user.id, memberName: user.name, groupId: "g2", amount: 1000, date: daysAgo(7), status: "paid" },
      { id: generateId(), memberId: "n1", memberName: "Ann Wambui", groupId: "g2", amount: 1000, date: daysAgo(7), status: "paid" },
    ],
    contributionAmount: 1000,
    frequency: "weekly",
    nextContributionDate: daysFromNow(3),
    balance: 12000,
    loans: [],
    votes: [],
    createdAt: daysAgo(80),
    color: GROUP_COLORS[1],
  };

  const wallet: Wallet = {
    balance: 8500,
    transactions: [
      { id: generateId(), type: "deposit", amount: 5000, description: "M-PESA Deposit", date: daysAgo(7), status: "completed" },
      { id: generateId(), type: "contribution", amount: 2000, description: "Contribution - Familia Investment", date: daysAgo(5), status: "completed" },
      { id: generateId(), type: "contribution", amount: 1000, description: "Contribution - Nairobi Hustlers", date: daysAgo(7), status: "completed" },
      { id: generateId(), type: "deposit", amount: 10000, description: "M-PESA Deposit", date: daysAgo(14), status: "completed" },
      { id: generateId(), type: "received", amount: 500, description: "Loan repayment interest", date: daysAgo(10), status: "completed" },
    ],
  };

  const notifications: Notification[] = [
    { id: generateId(), type: "contribution_due", title: "Contribution Due Soon", message: "Your KSh 1,000 contribution to Nairobi Hustlers is due in 3 days.", date: daysAgo(0), read: false, groupId: "g2" },
    { id: generateId(), type: "vote_started", title: "New Vote Started", message: "Grace Wanjiku started a vote in Familia Investment.", date: daysAgo(2), read: false, groupId: "g1" },
    { id: generateId(), type: "loan_approved", title: "Loan Approved", message: "Peter Otieno's loan request of KSh 5,000 was approved.", date: daysAgo(9), read: true, groupId: "g1" },
    { id: generateId(), type: "member_joined", title: "New Member", message: "Faith Ndegwa joined Nairobi Hustlers.", date: daysAgo(60), read: true, groupId: "g2" },
  ];

  return { user, groups: [group1, group2], wallet, notifications };
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setData(JSON.parse(raw));
        } catch {
          setData(createSeedData());
        }
      } else {
        const seed = createSeedData();
        setData(seed);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      }
    });
  }, []);

  const save = useCallback((next: AppData) => {
    setData(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addGroup = useCallback((g: Omit<Group, "id" | "createdAt" | "balance" | "contributions" | "loans" | "votes" | "members">) => {
    if (!data) return;
    const newGroup: Group = {
      ...g,
      id: generateId(),
      createdAt: new Date().toISOString(),
      balance: 0,
      contributions: [],
      loans: [],
      votes: [],
      members: [{ id: data.user.id, name: data.user.name, phone: data.user.phone, role: "admin", joinedAt: new Date().toISOString(), totalContributed: 0 }],
      color: GROUP_COLORS[data.groups.length % GROUP_COLORS.length],
    };
    save({ ...data, groups: [...data.groups, newGroup] });
  }, [data, save]);

  const addMember = useCallback((groupId: string, member: Omit<Member, "id" | "totalContributed" | "joinedAt">) => {
    if (!data) return;
    const newMember: Member = { ...member, id: generateId(), totalContributed: 0, joinedAt: new Date().toISOString() };
    const groups = data.groups.map((g) => g.id === groupId ? { ...g, members: [...g.members, newMember] } : g);
    save({ ...data, groups });
  }, [data, save]);

  const removeMember = useCallback((groupId: string, memberId: string) => {
    if (!data) return;
    const groups = data.groups.map((g) => g.id === groupId ? { ...g, members: g.members.filter((m) => m.id !== memberId) } : g);
    save({ ...data, groups });
  }, [data, save]);

  const makeContribution = useCallback((groupId: string, amount: number) => {
    if (!data) return;
    if (data.wallet.balance < amount) return;
    const contribution: Contribution = {
      id: generateId(),
      memberId: data.user.id,
      memberName: data.user.name,
      groupId,
      amount,
      date: new Date().toISOString(),
      status: "paid",
    };
    const tx: WalletTransaction = {
      id: generateId(),
      type: "contribution",
      amount,
      description: `Contribution - ${data.groups.find((g) => g.id === groupId)?.name ?? "Group"}`,
      date: new Date().toISOString(),
      status: "completed",
    };
    const groups = data.groups.map((g) =>
      g.id === groupId
        ? {
            ...g,
            balance: g.balance + amount,
            contributions: [contribution, ...g.contributions],
            members: g.members.map((m) =>
              m.id === data.user.id ? { ...m, totalContributed: m.totalContributed + amount } : m
            ),
          }
        : g
    );
    const wallet: Wallet = {
      balance: data.wallet.balance - amount,
      transactions: [tx, ...data.wallet.transactions],
    };
    save({ ...data, groups, wallet });
  }, [data, save]);

  const requestLoan = useCallback((groupId: string, amount: number, purpose: string) => {
    if (!data) return;
    const loan: Loan = {
      id: generateId(),
      memberId: data.user.id,
      memberName: data.user.name,
      groupId,
      amount,
      requestDate: new Date().toISOString(),
      status: "pending",
      purpose,
      repaidAmount: 0,
      interestRate: 5,
    };
    const groups = data.groups.map((g) => g.id === groupId ? { ...g, loans: [loan, ...g.loans] } : g);
    const notif: Notification = {
      id: generateId(),
      type: "general",
      title: "Loan Request Submitted",
      message: `Your loan request of KSh ${amount.toLocaleString()} has been submitted for approval.`,
      date: new Date().toISOString(),
      read: false,
      groupId,
    };
    save({ ...data, groups, notifications: [notif, ...data.notifications] });
  }, [data, save]);

  const approveLoan = useCallback((groupId: string, loanId: string) => {
    if (!data) return;
    const group = data.groups.find((g) => g.id === groupId);
    const loan = group?.loans.find((l) => l.id === loanId);
    if (!loan || !group) return;
    if (group.balance < loan.amount) return;
    const tx: WalletTransaction = {
      id: generateId(),
      type: "loan_disbursement",
      amount: loan.amount,
      description: `Loan from ${group.name}`,
      date: new Date().toISOString(),
      status: "completed",
    };
    const groups = data.groups.map((g) =>
      g.id === groupId
        ? {
            ...g,
            balance: g.balance - loan.amount,
            loans: g.loans.map((l) => l.id === loanId ? { ...l, status: "approved" as const } : l),
          }
        : g
    );
    const wallet: Wallet = {
      balance: data.wallet.balance + loan.amount,
      transactions: [tx, ...data.wallet.transactions],
    };
    const notif: Notification = {
      id: generateId(),
      type: "loan_approved",
      title: "Loan Approved",
      message: `Your loan of KSh ${loan.amount.toLocaleString()} has been approved and disbursed.`,
      date: new Date().toISOString(),
      read: false,
      groupId,
    };
    save({ ...data, groups, wallet, notifications: [notif, ...data.notifications] });
  }, [data, save]);

  const rejectLoan = useCallback((groupId: string, loanId: string) => {
    if (!data) return;
    const groups = data.groups.map((g) =>
      g.id === groupId
        ? { ...g, loans: g.loans.map((l) => l.id === loanId ? { ...l, status: "rejected" as const } : l) }
        : g
    );
    save({ ...data, groups });
  }, [data, save]);

  const repayLoan = useCallback((groupId: string, loanId: string, amount: number) => {
    if (!data) return;
    if (data.wallet.balance < amount) return;
    const group = data.groups.find((g) => g.id === groupId);
    const loan = group?.loans.find((l) => l.id === loanId);
    if (!loan) return;
    const total = loan.amount * (1 + loan.interestRate / 100);
    const newRepaid = loan.repaidAmount + amount;
    const groups = data.groups.map((g) =>
      g.id === groupId
        ? {
            ...g,
            balance: g.balance + amount,
            loans: g.loans.map((l) => l.id === loanId ? { ...l, repaidAmount: newRepaid, status: newRepaid >= total ? "repaid" as const : l.status } : l),
          }
        : g
    );
    const tx: WalletTransaction = {
      id: generateId(),
      type: "loan_repayment",
      amount,
      description: `Loan repayment - ${group?.name}`,
      date: new Date().toISOString(),
      status: "completed",
    };
    const wallet: Wallet = {
      balance: data.wallet.balance - amount,
      transactions: [tx, ...data.wallet.transactions],
    };
    save({ ...data, groups, wallet });
  }, [data, save]);

  const createVote = useCallback((groupId: string, title: string, description: string, options: string[], deadline: string) => {
    if (!data) return;
    const vote: Vote = {
      id: generateId(),
      groupId,
      title,
      description,
      options: options.map((text) => ({ id: generateId(), text, votes: [] })),
      createdBy: data.user.id,
      deadline,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    const groups = data.groups.map((g) => g.id === groupId ? { ...g, votes: [vote, ...g.votes] } : g);
    save({ ...data, groups });
  }, [data, save]);

  const castVote = useCallback((groupId: string, voteId: string, optionId: string) => {
    if (!data) return;
    const groups = data.groups.map((g) =>
      g.id === groupId
        ? {
            ...g,
            votes: g.votes.map((v) =>
              v.id === voteId
                ? {
                    ...v,
                    options: v.options.map((o) => ({
                      ...o,
                      votes: o.id === optionId
                        ? [...o.votes.filter((uid) => uid !== data.user.id), data.user.id]
                        : o.votes.filter((uid) => uid !== data.user.id),
                    })),
                  }
                : v
            ),
          }
        : g
    );
    save({ ...data, groups });
  }, [data, save]);

  const depositToWallet = useCallback((amount: number) => {
    if (!data) return;
    const tx: WalletTransaction = {
      id: generateId(),
      type: "deposit",
      amount,
      description: "M-PESA Deposit",
      date: new Date().toISOString(),
      status: "completed",
    };
    const wallet: Wallet = {
      balance: data.wallet.balance + amount,
      transactions: [tx, ...data.wallet.transactions],
    };
    save({ ...data, wallet });
  }, [data, save]);

  const withdrawFromWallet = useCallback((amount: number): boolean => {
    if (!data || data.wallet.balance < amount) return false;
    const tx: WalletTransaction = {
      id: generateId(),
      type: "withdrawal",
      amount,
      description: "M-PESA Withdrawal",
      date: new Date().toISOString(),
      status: "completed",
    };
    const wallet: Wallet = {
      balance: data.wallet.balance - amount,
      transactions: [tx, ...data.wallet.transactions],
    };
    save({ ...data, wallet });
    return true;
  }, [data, save]);

  const markNotificationsRead = useCallback(() => {
    if (!data) return;
    save({ ...data, notifications: data.notifications.map((n) => ({ ...n, read: true })) });
  }, [data, save]);

  const updateProfile = useCallback((name: string, phone: string) => {
    if (!data) return;
    const user = { ...data.user, name, phone };
    save({ ...data, user });
  }, [data, save]);

  if (!data) return null;

  const unreadCount = data.notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user: data.user,
        groups: data.groups,
        wallet: data.wallet,
        notifications: data.notifications,
        unreadCount,
        addGroup,
        addMember,
        removeMember,
        makeContribution,
        requestLoan,
        approveLoan,
        rejectLoan,
        repayLoan,
        createVote,
        castVote,
        depositToWallet,
        withdrawFromWallet,
        markNotificationsRead,
        updateProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
