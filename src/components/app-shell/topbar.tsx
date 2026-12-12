import { Badge } from "@/components/ui/badge";
import { ModeToggle } from "@/components/mode-toggle";
import { MobileNav } from "@/components/app-shell/mobile-nav";
import { UserMenu } from "@/components/app-shell/user-menu";

function initialsFrom(name: string, email: string): string {
  const base = name.trim() || email;
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

export function Topbar({
  workspaceName,
  role,
  isSuperAdmin,
  userName,
  userEmail,
}: {
  workspaceName: string;
  role: string;
  isSuperAdmin: boolean;
  userName: string;
  userEmail: string;
}) {
  return (
    <header className="bg-background/80 sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur lg:px-6">
      <MobileNav isSuperAdmin={isSuperAdmin} />
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate font-medium">{workspaceName}</span>
        <Badge variant="secondary" className="capitalize">
          {role}
        </Badge>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <ModeToggle />
        <UserMenu
          name={userName}
          email={userEmail}
          initials={initialsFrom(userName, userEmail)}
        />
      </div>
    </header>
  );
}
