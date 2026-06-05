import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex min-w-0 items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[hsl(var(--brand-blue))]/12 text-[hsl(var(--brand-blue))] hover:bg-[hsl(var(--brand-blue))]/18",
        secondary: "border-transparent bg-[hsl(var(--brand-green))]/12 text-[hsl(var(--brand-green))] hover:bg-[hsl(var(--brand-green))]/18",
        destructive: "border-transparent bg-destructive/12 text-destructive hover:bg-destructive/18",
        outline: "border-white/40 bg-white/60 text-foreground dark:border-white/10 dark:bg-white/5",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
