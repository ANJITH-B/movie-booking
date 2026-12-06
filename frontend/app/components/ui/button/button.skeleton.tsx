import { Skeleton } from "../skeleton";
import { controlSizes } from "./button.variants";
export function ButtonSkeleton({size="md",fullWidth=false,className=""}: {size?: keyof typeof controlSizes;fullWidth?:boolean;className?:string}) {return <Skeleton className={`${controlSizes[size]} rounded-control ${fullWidth ? "w-full" : "w-28"} ${className}`} />;}
