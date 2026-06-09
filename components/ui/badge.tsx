import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeProps = React.ComponentProps<"span"> & {
  variant?: "default" | "gold" | "teal" | "navy";
};

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-center",
        variant === "default" && "bg-card-tint text-deep-teal",
        variant === "gold" && "bg-gold text-ink",
        variant === "teal" && "bg-teal text-white",
        variant === "navy" && "bg-ink text-white",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
