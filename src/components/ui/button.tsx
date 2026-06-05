import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-w-0 items-center justify-center gap-2 whitespace-normal break-words rounded-2xl text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--brand-blue))_58%,hsl(var(--brand-green)))] text-primary-foreground shadow-[0_18px_35px_rgba(15,76,129,0.26)] hover:scale-[1.01] hover:shadow-[0_24px_45px_rgba(15,76,129,0.32)]",
        destructive: "bg-destructive text-destructive-foreground shadow-[0_18px_35px_rgba(127,29,29,0.25)] hover:bg-destructive/90",
        outline:
          "border border-border/70 bg-panel-glass text-foreground backdrop-blur-md hover:bg-background/90 hover:text-foreground",
        secondary:
          "bg-[linear-gradient(135deg,hsl(var(--brand-green))/0.12,hsl(var(--brand-yellow))/0.16)] text-[hsl(var(--primary))] hover:bg-[linear-gradient(135deg,hsl(var(--brand-green))/0.18,hsl(var(--brand-yellow))/0.22)]",
        ghost: "hover:bg-secondary hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 rounded-xl px-3.5",
        lg: "h-12 rounded-2xl px-8",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
