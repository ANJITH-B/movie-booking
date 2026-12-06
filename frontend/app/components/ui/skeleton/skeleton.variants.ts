import { tv, type VariantProps } from "tailwind-variants";

export const skeletonVariants = tv({
  base: ["block", "shrink-0", "pointer-events-none", "select-none"],

  variants: {
    shape: {
      rectangle: "rounded-md",
      circle: "aspect-square rounded-full",
      text: "h-4 rounded-sm",
      card: "rounded-card",
    },

    animation: {
      pulse: "motion-safe:animate-skeleton-pulse",
      shimmer: "skeleton-shimmer",
      none: "",
    },

    tone: {
      default: "bg-skeleton",
      muted: "bg-skeleton-muted",
    },

    fullWidth: {
      true: "w-full",
    },
  },

  defaultVariants: {
    shape: "rectangle",
    animation: "shimmer",
    tone: "default",
    fullWidth: false,
  },
});

export type SkeletonVariants = VariantProps<typeof skeletonVariants>;
