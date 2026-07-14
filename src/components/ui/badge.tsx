import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold tracking-tight transition-all",
  {
    variants: {
      variant: {
        default: "bg-hl-green-soft text-hl-green-ink border border-rh-lime/20",
        verified: "bg-emerald-50 text-emerald-700 border border-emerald-100",
        pasted: "bg-amber-50 text-amber-700 border border-amber-100",
        pending: "bg-neutral-100 text-neutral-600 border border-neutral-200",
        sniped: "bg-violet-50 text-violet-700 border border-violet-100",
        destructive: "bg-rose-50 text-rose-600 border border-rose-100",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
