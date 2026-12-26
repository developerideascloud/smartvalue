import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href: string };
export function PageHead({ title, lead, crumbs = [], children }: { title: string; lead?: string; crumbs?: Crumb[]; children?: ReactNode }) {
  const trail = [{ label: "Home", href: "/" }, ...crumbs];
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [...trail, { label: title, href: "" }].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href && { item: `https://smartvalue.biz${c.href}` }) })),
  };
  return (
    <div className="border-b border-line bg-beige">
      <div className="wrap py-10 md:py-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap gap-x-2 text-sm text-muted">
            {trail.map((c) => <li key={c.href} className="after:ml-2 after:content-['/']"><Link href={c.href} className="inline-block py-1 hover:text-ink hover:underline">{c.label}</Link></li>)}
            <li aria-current="page" className="py-1 text-ink">{title}</li>
          </ol>
        </nav>
        <h1 className="mt-3 max-w-5xl text-h1">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-lead text-muted">{lead}</p>}
        {children}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </div>
  );
}
