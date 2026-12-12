import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * HAWP brand mark — a rounded tile with a chat bubble glyph.
 * Uses `currentColor` for the glyph so it adapts to context; the tile is
 * brand green. Swap this out when Abhigyan provides the final HIY logo asset.
 */
export function HawpMark({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-7", className)}
      {...props}
    >
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M16 7.5c-4.97 0-9 3.47-9 7.75 0 2.3 1.17 4.37 3.02 5.78l-.78 3.22a.5.5 0 0 0 .72.56l3.6-1.93c.78.18 1.6.27 2.44.27 4.97 0 9-3.47 9-7.75S20.97 7.5 16 7.5Z"
        className="fill-primary-foreground"
      />
    </svg>
  );
}

export function HawpWordmark({
  className,
  showTagline = false,
}: {
  className?: string;
  showTagline?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <HawpMark />
      <div className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight">HAWP</span>
        {showTagline && (
          <span className="text-muted-foreground text-[11px]">
            by HIY Agency
          </span>
        )}
      </div>
    </div>
  );
}
