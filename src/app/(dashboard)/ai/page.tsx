import type { Metadata } from "next";
import { Bot } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "AI Assistant" };

export default function AiPage() {
  return (
    <>
      <PageHeader
        title="AI Assistant"
        description="A WhatsApp chatbot trained on your business knowledge, with human handover."
      />
      <EmptyState
        icon={Bot}
        title="AI assistant not configured"
        description="Add a knowledge base, set a persona, and let the assistant answer enquiries in Hindi, English and Hinglish. The AI chatbot arrives in M6."
      />
    </>
  );
}
