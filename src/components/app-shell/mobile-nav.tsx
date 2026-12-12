"use client";

import * as React from "react";
import { Menu } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { HawpWordmark } from "@/components/brand";
import { NavLinks } from "@/components/app-shell/nav-links";

export function MobileNav({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="h-16 justify-center px-5">
          <SheetTitle className="text-left">
            <HawpWordmark />
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col px-3 pb-4">
          <NavLinks
            isSuperAdmin={isSuperAdmin}
            onNavigate={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
