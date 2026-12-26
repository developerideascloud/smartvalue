import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/content";
import { longDate } from "@/lib/format";

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <li key={p.slug}><Link href={`/${p.slug}`} className="zoom group block">
          <span className="block aspect-[16/10] overflow-hidden rounded-sm bg-sage"><Image src={p.image ?? "/images/world/achievers.webp"} alt="" width={800} height={500} sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw" quality={70} className="zoom-img h-full w-full object-cover" /></span>
          <time dateTime={p.date} className="mt-4 block text-sm text-muted">{longDate(p.date)}</time>
          <h2 className="mt-1 text-h3 group-hover:text-forest">{p.title}</h2>
          {p.category === "blog" && <p className="mt-2 line-clamp-3 text-muted">{p.excerpt}</p>}
        </Link></li>
      ))}
    </ul>
  );
}
