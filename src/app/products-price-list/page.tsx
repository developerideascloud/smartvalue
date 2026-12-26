import type { Metadata } from "next";
import { DataTable } from "@/components/DataTable";
import { PageHead } from "@/components/PageHead";
import { pages, type Cell } from "@/lib/content";
import { rupees } from "@/lib/format";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = { title: "Products Price List", description: "Searchable SmartValue price list with product codes and MRP.", alternates: { canonical: "/products-price-list" } };
export default function Page() {
  const rows = pages["products-price-list"].blocks.flatMap((b) => b.t === "table" ? b.rows : [])
    .filter((r) => r.length >= 3 && !/product code/i.test(r[0].x))
    .map((r): Cell[] => { const n = Number(r[2].x.replace(/[^\d.]/g, "")); return [r[0], r[1], { x: n ? rupees(n) : r[2].x }]; });
  return (
    <>
      <PageHead title="Products Price List" lead={`Search by product name or code. To confirm a price, call Smart Care on ${CONTACT.tollFree}.`} crumbs={[{ label: "Products", href: "/products" }]} />
      <div className="wrap py-10 lg:py-14"><div className="max-w-5xl"><DataTable label="Price list" head={["Product code", "Product name", "MRP"]} rows={rows} numericLast /></div></div>
    </>
  );
}
