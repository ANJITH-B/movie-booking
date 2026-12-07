import { tv, type VariantProps } from "tailwind-variants";
export const controlSizes = {
  sm: "h-control-sm",
  md: "h-control-md",
  lg: "h-control-lg",
} as const;
export const buttonVariants = tv({
  base: "relative inline-flex items-center justify-center gap-2 rounded-control font-medium transition-interactive disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-disabled",
  variants: {
    variant: {
      primary:
        "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
      secondary: "border border-border bg-surface hover:bg-surface-hover",
      ghost: "text-text-secondary hover:bg-surface-hover",
      danger: "bg-danger-solid text-danger-foreground hover:bg-danger-hover",
    },
    size: {
      sm: `${controlSizes.sm} px-3 text-xs`,
      md: `${controlSizes.md} px-4 text-sm`,
      lg: `${controlSizes.lg} px-6 text-base`,
    },
    fullWidth: { true: "w-full" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});
export type ButtonVariants = VariantProps<typeof buttonVariants>;
