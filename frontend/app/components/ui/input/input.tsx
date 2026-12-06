import type { ComponentPropsWithRef } from "react";
import { inputVariants } from "./input.variants";
export function Input({className,...props}: ComponentPropsWithRef<"input">) {return <input {...props} className={inputVariants({className,invalid: props["aria-invalid"] === true})} />;}
