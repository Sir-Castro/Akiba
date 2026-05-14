# Akiba

**Akiba** (Swahili for *Savings* or *Reserve*) is a sophisticated, proprietary financial management platform designed specifically for **Chamas**—self-help investment groups and savings clubs. It provides a secure, transparent, and decentralized-first digital ledger to empower communities to grow their wealth together.

## 🚀 Key Features

### 💰 Group Collective Savings
- **Dynamic Contributions**: Specialized tracking for weekly, bi-weekly, or monthly contributions.
- **Real-time Balance Sheets**: Holistic view of group liquidity and individual member equity.
- **Automated Reminders**: Push notifications for upcoming and overdue contributions.

### 🏦 Intelligent Loan System
- **Request Workflow**: Members can submit loan requests with specific purposes directly through the app.
- **Group Approval**: Multi-member approval flow based on group governance rules.
- **Repayment Tracking**: Automated interest calculation and repayment schedules.

### 🗳️ Transparent Governance
- **Voting System**: Decentralized voting on group decisions, interest rate changes, or new member entries.
- **Audit Trails**: Irreversible logs of all financial transactions and governance actions.

### 💳 Digital Wallet Integration
- **M-PESA Styled Experience**: Seamless deposit and withdrawal flows.
- **Personal vs. Group Wallets**: Manage personal liquidity alongside group commitments.

---

## 🏗️ Technical Architecture

Akiba is built as a highly modular **pnpm monorepo**, ensuring clean separation of concerns and high scalability.

### Project Structure
- **`artifacts/mobile`**: A high-performance **Expo (React Native)** application using Expo Router for file-based navigation.
- **`artifacts/api-server`**: A robust **Node.js/Express** backend serving as the central synchronization engine.
- **`lib/db`**: Database persistence layer using **Drizzle ORM** (PostgreSQL).
- **`lib/api-spec`**: Centralized **OpenAPI (3.1)** specification for API-first development.
- **`lib/api-client-react`**: Generated React Query hooks for type-safe data fetching.
- **`lib/api-zod`**: Shared validation schemas across the entire stack.

### Technology Stack
- **Languages**: TypeScript (Strict Mode)
- **Frontend**: React Native, Expo, Framer Motion, Lucide Icons
- **Backend**: Express 5, Pino (High-speed logging)
- **Database**: PostgreSQL, Drizzle ORM
- **Build/Ops**: pnpm, esbuild, TypeScript Build Mode

---

## 🚦 Getting Started

### Prerequisites
- Node.js 24+
- pnpm 10+
- Expo Go (for mobile development)

### Installation
1. Clone the repository
   ```bash
   git clone https://github.com/Sir-Castro/Akiba.git
   cd Akiba
   ```
2. Install dependencies
   ```bash
   pnpm install
   ```
3. Run Development Servers
   - **API Server**: `pnpm --filter @workspace/api-server run dev`
   - **Mobile App**: `pnpm --filter @workspace/mobile run dev`

---

## 📜 License

**All Rights Reserved.** 

This software is proprietary and confidential. Unauthorized copying, modification, or distribution is strictly prohibited. Refer to the [LICENSE](file:///LICENSE) file for full details.

---

## 👥 Authors

- **Sir Castro** — *Lead Developer*

---
*Built with ❤️ for the community.*
