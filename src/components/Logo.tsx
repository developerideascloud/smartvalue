import Image from "next/image";
/** The original logo file, untouched. Served unoptimised so its colours are never recompressed. */
export function Logo({ className = "" }: { className?: string }) {
  return <Image src="/images/smartvalue-logo.png" alt="SmartValue" width={954} height={143} unoptimized loading="eager" className={`h-auto ${className}`} />;
}
