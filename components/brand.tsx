import Image from "next/image";

export function Brand() {
  return <span className="inline-flex items-center gap-2.5 align-middle">
    <Image src="/brand-icon.svg" alt="" width={28} height={28} unoptimized className="shrink-0" />
    <span>vv<span className="brand-mark">[.]</span><span className="brand-suffix">deploy</span></span>
  </span>;
}
