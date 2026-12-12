import type { Metadata } from "next";
import { Users } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Contacts" };

export default function ContactsPage() {
  return (
    <>
      <PageHeader
        title="Contacts"
        description="Your contact database, tags, custom fields and lead pipeline."
      />
      <EmptyState
        icon={Users}
        title="No contacts yet"
        description="Contacts are created automatically from incoming WhatsApp messages, or imported via CSV. The CRM, tags and kanban pipeline arrive in M3."
      />
    </>
  );
}
