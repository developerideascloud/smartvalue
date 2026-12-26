import Image from "next/image";
import Link from "next/link";
import type { Mini } from "@/lib/discover";
import { rupees } from "@/lib/format";

/** Store photo on a warm ground. Most store photos carry a red size flag in the corner, already given in the text, so they are framed a little closer. */
export function Shot({ src, sizes, alt = "", className = "" }: { src: string | null; sizes: string; alt?: string; className?: string }) {
  const flagged = !!src && /\/\d+(-copy)?\.webp$/.test(src);
  return <span className={`shot ${className}`} data-flagged={flagged}>{src && <Image src={src} alt={alt} width={1080} height={1080} sizes={sizes} quality={80} draggable={false} />}</span>;
}
export function MiniCard({ p, note, onDark, sizes = "120px" }: { p: Mini; note?: string; onDark?: boolean; sizes?: string }) {
  return (
    <Link href={`/product/${p.slug}`} className="mini group">
      <Shot src={p.image} sizes={sizes} />
      <span className="min-w-0">
        <span className="line-clamp-2 leading-snug font-semibold">{p.name}</span>
        <span className={`mt-0.5 block text-sm ${onDark ? "text-ivory/80" : "text-muted"}`}>MRP <span className={`font-semibold tabular-nums ${onDark ? "text-ivory" : "text-ink"}`}>{rupees(p.price)}</span>{p.listPrice && <> (price list {rupees(p.listPrice)})</>}</span>
        {note && <span className={`mt-0.5 block text-sm ${onDark ? "text-ivory/80" : "text-muted"}`}>{note}</span>}
      </span>
    </Link>
  );
}
