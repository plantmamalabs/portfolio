"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

const links = [{ href: "/fuss", label: "Fuss" }, { href: "/services", label: "Services" }, { href: "/about", label: "About" }];
export function Header() { const [open, setOpen] = useState(false); return <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-[#FAFAFA]/85 backdrop-blur-lg"><div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8"><Logo /><nav className="hidden items-center gap-7 md:flex">{links.map(l => <Link key={l.href} href={l.href} className="text-sm font-semibold text-zinc-600 transition hover:text-black">{l.label}</Link>)}</nav><div className="hidden md:block"><Button href="/contact" className="px-4 py-2.5">Start a project</Button></div><button onClick={() => setOpen(!open)} className="rounded-lg p-2 md:hidden" aria-label="Toggle menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button></div>{open && <div className="border-t bg-[#FAFAFA] px-5 py-5 md:hidden"><nav className="flex flex-col gap-4">{links.map(l => <Link onClick={() => setOpen(false)} key={l.href} href={l.href} className="font-semibold">{l.label}</Link>)}<Button href="/contact" className="mt-2 w-fit">Start a project</Button></nav></div>}</header>; }
