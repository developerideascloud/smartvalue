import type { Metadata } from "next";
import { Journey } from "@/components/Journey";
import { PageHead } from "@/components/PageHead";
import { LINKS } from "@/lib/site";

export const metadata: Metadata = { title: "Smart Opportunity", description: "How the SmartValue associate opportunity works: strategy, registration, incentives and recognition.", alternates: { canonical: "/smart-opportunity" } };
export default function Page() {
  return (
    <>
      <PageHead title="Smart Opportunity" lead="SmartValue provides a platform to join as an associate and sell products you have used yourself.">
        <a href={LINKS.register} className="btn mt-8">Register as an associate</a>
      </PageHead>
      <Journey />
    </>
  );
}
