import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Button({ href, children, variant = "dark", className }: { href: string; children: React.ReactNode; variant?: "dark" | "light" | "green"; className?: string }) {
  const styles = { dark: "bg-[#111] text-white hover:bg-zinc-800", light: "border border-zinc-300 bg-white hover:bg-zinc-50", green: "bg-plant text-[#111] hover:bg-[#83c561]" };
  return <Link href={href} className={cn("group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plant", styles[variant], className)}>{children}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>;
}
