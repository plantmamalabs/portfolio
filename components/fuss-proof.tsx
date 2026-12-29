import Link from "next/link";

export function FussProof({ service }: { service: string }) {
  const text = service === "Developer Tools"
    ? "I run Fuss on your binaries and report failures with replay seeds."
    : service === "Cloud & Platform Engineering"
      ? "See how Fuss tests failure recovery."
      : null;
  return text && <Link className="mt-3 block text-sm font-semibold text-[#386c24] underline underline-offset-4" href="/fuss">{text}</Link>;
}
