import { tv } from "tailwind-variants";
export const selectVariants = tv({base: "h-control-md w-full rounded-control border border-border-strong bg-surface px-3 text-sm text-text-primary transition-interactive disabled:opacity-50", variants: {invalid: {true: "border-danger"}}});
