import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap section"><h1 className="text-h1">This page isn’t here</h1><p className="mt-5 max-w-xl text-lead text-muted">The address may have changed. Search for a product or start from one of these pages.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/products" className="btn">Browse products</Link><Link href="/search" className="btn btn-quiet">Search</Link><Link href="/" className="btn btn-quiet">Go to the homepage</Link></div></div>
  );
}
