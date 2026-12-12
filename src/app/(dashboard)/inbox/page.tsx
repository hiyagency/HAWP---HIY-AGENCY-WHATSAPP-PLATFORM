import type { Metadata } from "next";
import { MessagesSquare } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Inbox" };

export default function InboxPage() {
  return (
    <>
      <PageHeader
        title="Inbox"
        description="Your shared WhatsApp team inbox — conversations in real time."
      />
      <EmptyState
        icon={MessagesSquare}
        title="No conversations yet"
        description="Once your WhatsApp number is connected (M1) and a customer messages you, their conversations appear here in real time."
      />
    </>
  );
}
