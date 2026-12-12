import Link from "next/link";

import { HawpWordmark } from "@/components/brand";
import { NavLinks } from "@/components/app-shell/nav-links";

export function Sidebar({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  return (
    <aside className="bg-sidebar border-sidebar-border hidden w-64 shrink-0 flex-col border-r lg:flex">
      <div className="flex h-16 items-center px-5">
        <Link href="/dashboard">
          <HawpWordmark />
        </Link>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-4">
        <NavLinks isSuperAdmin={isSuperAdmin} />
      </div>
    </aside>
  );
}
