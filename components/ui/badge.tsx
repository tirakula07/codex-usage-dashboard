import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-accent-cyan/40 bg-accent-cyan/12 text-accent-cyan",
        secondary: "border-card-border bg-muted text-muted-foreground",
        success: "border-accent-emerald/40 bg-accent-emerald/12 text-accent-emerald",
        warning: "border-accent-amber/40 bg-accent-amber/12 text-accent-amber",
        danger: "border-accent-rose/40 bg-accent-rose/12 text-accent-rose",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
