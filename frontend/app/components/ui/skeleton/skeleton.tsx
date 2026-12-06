import type { ComponentPropsWithRef } from "react";

import { skeletonVariants, type SkeletonVariants } from "./skeleton.variants";

export interface SkeletonProps
  extends ComponentPropsWithRef<"div">, SkeletonVariants {}

export function Skeleton({
  shape,
  animation,
  tone,
  fullWidth,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={skeletonVariants({
        shape,
        animation,
        tone,
        fullWidth,
        className,
      })}
    />
  );
}
