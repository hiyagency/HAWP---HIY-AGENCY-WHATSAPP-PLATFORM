"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { adminNav, mainNav, settingsNav, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

function NavSection({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <item.icon className="size-4 shrink-0" />
            {item.title}
          </Link>
        );
      })}
    </div>
  );
}

export function NavLinks({
  isSuperAdmin,
  onNavigate,
}: {
  isSuperAdmin: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col justify-between gap-6">
      <NavSection items={mainNav} pathname={pathname} onNavigate={onNavigate} />
      <div className="flex flex-col gap-0.5">
        {isSuperAdmin && (
          <NavSection
            items={adminNav}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        )}
        <NavSection
          items={settingsNav}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      </div>
    </nav>
  );
}
