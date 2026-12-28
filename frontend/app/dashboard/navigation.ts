import {
  LayoutGrid,
  ArrowRightLeft,
  BookText,
  ChartLine,
  Users,
  FileText,
  Search,
  Sparkle,
  TriangleAlert,
  ChartColumn,
  SquareCheck,
  Clock,
  Shield,
  Database,
  Settings,
} from "lucide-react";
export const pages = [
  { slug: "", name: "Overview", icon: LayoutGrid },
  { slug: "transactions", name: "Transactions", icon: ArrowRightLeft },
  { slug: "ledger", name: "Accounts & Ledger", icon: BookText },
  { slug: "budgets", name: "Cash Flow & Budgets", icon: ChartLine },
  { slug: "counterparties", name: "Counterparties", icon: Users },
  { slug: "documents", name: "Documents", icon: FileText },
  { slug: "search", name: "Knowledge Search", icon: Search },
  { slug: "assistant", name: "AI Assistant", icon: Sparkle },
  { slug: "alerts", name: "AI Insights & Alerts", icon: TriangleAlert },
  { slug: "reports", name: "Reports", icon: ChartColumn },
  { slug: "approvals", name: "Review & Approvals", icon: SquareCheck },
  { slug: "audit", name: "Audit Trail", icon: Clock },
  { slug: "users", name: "Users & Roles", icon: Shield },
  { slug: "sources", name: "Data Sources", icon: Database },
  { slug: "settings", name: "Settings & Governance", icon: Settings },
];
export const groups = [
  ["Overview", 0],
  ["Finance", 1],
  ["Knowledge", 5],
  ["Intelligence", 7],
  ["Controls", 10],
  ["Administration", 12],
] as const;
export const url = (i: number) =>
  i ? "/dashboard/" + pages[i].slug : "/dashboard";
