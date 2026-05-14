export interface User {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  role: "admin" | "member";
  joinedAt: string;
  totalContributed: number;
  avatar?: string;
}

export interface Contribution {
  id: string;
  memberId: string;
  memberName: string;
  groupId: string;
  amount: number;
  date: string;
  status: "paid" | "pending" | "overdue";
}

export interface Group {
  id: string;
  name: string;
  description: string;
  members: Member[];
  contributions: Contribution[];
  contributionAmount: number;
  frequency: "weekly" | "biweekly" | "monthly";
  nextContributionDate: string;
  balance: number;
  loans: Loan[];
  votes: Vote[];
  createdAt: string;
  color: string;
}

export interface Loan {
  id: string;
  memberId: string;
  memberName: string;
  groupId: string;
  amount: number;
  requestDate: string;
  status: "pending" | "approved" | "rejected" | "repaid";
  purpose: string;
  repaidAmount: number;
  interestRate: number;
}

export interface VoteOption {
  id: string;
  text: string;
  votes: string[];
}

export interface Vote {
  id: string;
  groupId: string;
  title: string;
  description: string;
  options: VoteOption[];
  createdBy: string;
  deadline: string;
  status: "active" | "closed";
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  type:
    | "deposit"
    | "withdrawal"
    | "contribution"
    | "loan_disbursement"
    | "loan_repayment"
    | "received";
  amount: number;
  description: string;
  date: string;
  status: "completed" | "pending";
}

export interface Wallet {
  balance: number;
  transactions: WalletTransaction[];
}

export interface Notification {
  id: string;
  type:
    | "contribution_due"
    | "loan_approved"
    | "vote_started"
    | "member_joined"
    | "general"
    | "loan_rejected";
  title: string;
  message: string;
  date: string;
  read: boolean;
  groupId?: string;
}
