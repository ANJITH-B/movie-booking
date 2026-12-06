import { Button } from "~/components/ui/button";
export function ErrorState({message,onRetry}:{message:string;onRetry:()=>void}){return <section role="alert" className="space-y-3 rounded-card border border-border p-6"><p className="text-sm text-danger-text">{message}</p><Button variant="secondary" onClick={onRetry}>Retry</Button></section>;}
