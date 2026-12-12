import {
  BarChart3,
  Bot,
  LayoutDashboard,
  Megaphone,
  MessagesSquare,
  Settings,
  Shield,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const mainNav: NavItem[] = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Inbox", href: "/inbox", icon: MessagesSquare },
  { title: "Contacts", href: "/contacts", icon: Users },
  { title: "Campaigns", href: "/campaigns", icon: Megaphone },
  { title: "Automations", href: "/automations", icon: Workflow },
  { title: "AI Assistant", href: "/ai", icon: Bot },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
];

export const settingsNav: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
];

export const adminNav: NavItem[] = [
  { title: "Agency Admin", href: "/admin", icon: Shield },
];
