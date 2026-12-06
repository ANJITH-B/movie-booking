import { tv, type VariantProps } from "tailwind-variants";
import type { ComponentPropsWithRef } from "react";
const styles=tv({base:"inline-flex rounded-sm px-2 py-1 text-xs font-medium",variants:{tone:{neutral:"bg-neutral-bg text-neutral-text",success:"bg-success-bg text-success-text",warning:"bg-warning-bg text-warning-text",danger:"bg-danger-bg text-danger-text"}},defaultVariants:{tone:"neutral"}});
export function Badge({tone,className,...props}:ComponentPropsWithRef<"span"> & VariantProps<typeof styles>){return <span {...props} className={styles({tone,className})}/>;}
