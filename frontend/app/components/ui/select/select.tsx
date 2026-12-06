import type { ComponentPropsWithRef } from "react";
import { selectVariants } from "./select.variants";
export function Select({className,...props}: ComponentPropsWithRef<"select">) {return <select {...props} className={selectVariants({className,invalid: props["aria-invalid"] === true})} />;}
