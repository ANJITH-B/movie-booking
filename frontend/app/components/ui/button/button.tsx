import type { ComponentPropsWithRef } from "react";
import { Spinner } from "../spinner";
import { buttonVariants, type ButtonVariants } from "./button.variants";
export interface ButtonProps
  extends ComponentPropsWithRef<"button">, ButtonVariants {
  isLoading?: boolean;
}
export function Button({
  variant,
  size,
  fullWidth,
  isLoading,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={buttonVariants({ variant, size, fullWidth, className })}
    >
      <span
        className={`inline-flex items-center gap-2 ${isLoading ? "opacity-0" : ""}`}
      >
        {children}
      </span>
      {isLoading && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner />
        </span>
      )}
    </button>
  );
}
