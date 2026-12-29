import Link from "next/link";
import { Logo } from "@/components/logo";
import { blog } from "@/lib/fuss";

export function Footer() {
  return <footer className="border-t border-zinc-200">
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 lg:flex-row lg:items-end lg:justify-between lg:px-8">
      <div><Logo /><p className="mt-4 max-w-xs text-sm leading-6 text-zinc-500">A product engineering studio for founders with ambitious ideas.</p></div>
      <nav aria-label="Footer" className="flex flex-wrap gap-5 text-sm font-semibold text-zinc-600">
        <Link href="/services">Services</Link>
        <Link href="/fuss">Fuss</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <a href="https://github.com/kriyanshii">GitHub</a>
        <a href="https://x.com/kriyanshii">X (@kriyanshii)</a>
        <a href={blog}>Blog</a>
      </nav>
      <p className="mono text-xs text-zinc-500">© {new Date().getFullYear()} PlantMamaLabs</p>
    </div>
  </footer>;
}
