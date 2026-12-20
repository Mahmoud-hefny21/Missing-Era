import Link from "next/link";
import Image from "next/image";
import { brand } from "@/config/media";

export function Logo() {
  return (
    <Link
      prefetch={false}
      href="/"
      aria-label="Missing Era home"
      className="block w-40 sm:w-48 shrink-0 active:transform-none"
    >
      <Image
        alt="MISSING ERA"
        src={brand("logo-horizontal", "f_webp,q_auto:best,w_576")}
        width={192}
        height={44}
        unoptimized
        priority
        className="h-auto w-full dark:hidden"
      />
      <Image
        alt="MISSING ERA"
        src={brand("logo-horizontal-dark", "f_webp,q_auto:best,w_576")}
        width={192}
        height={44}
        unoptimized
        priority
        className="hidden h-auto w-full dark:block"
      />
    </Link>
  );
}
