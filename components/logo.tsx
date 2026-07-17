import Link from "next/link";
import Image from "next/image";

export function Logo() {
  return <Link href="/" className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plant" aria-label="PlantMamaLabs home">
    <span className="relative block h-[30px] w-[205px] overflow-hidden sm:w-[220px]">
      <Image src="/plantmamalabs-logo.svg" alt="PlantMamaLabs" width={375} height={375} priority className="absolute -left-[9px] -top-[102px] w-[230px] max-w-none mix-blend-multiply sm:-left-[10px] sm:-top-[110px] sm:w-[248px]" />
    </span>
  </Link>;
}
