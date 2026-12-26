import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Presence } from "@/components/Presence";
import { OFFICES } from "@/lib/branches";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = { title: "Contact Us", description: "SmartValue Smart Care, registered office and branch offices across India.", alternates: { canonical: "/contact" } };

export default function Page() {
  return (
    <>
      <PageHead title="Contact us" lead="Call or write to Smart Care, or find your nearest branch." />
      <div className="wrap grid gap-x-16 gap-y-10 py-12 md:grid-cols-2 lg:py-16">
        <section>
          <h2 className="text-h2">Smart Care</h2>
          <p className="mt-5"><a href={CONTACT.tollFreeHref} className="font-display text-[clamp(2rem,1.6rem+1.8vw,3rem)] leading-tight text-forest lining-nums">{CONTACT.tollFree}</a><span className="block text-muted">Toll free, {CONTACT.hours}</span></p>
          <p className="mt-5">Landline <a className="link" href={CONTACT.landlineHref}>{CONTACT.landline}</a></p>
          <p className="mt-1">Email <a className="link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
        </section>
        <section>
          <h2 className="text-h2">Registered office</h2>
          <address className="mt-5 text-lead not-italic">{CONTACT.address.map((l) => <span className="block" key={l}>{l}</span>)}</address>
          <p className="mt-6 text-muted">Have a complaint? <Link className="link text-ink" href="/grievance">Write to a grievance officer</Link></p>
        </section>
      </div>
      <Presence offices={OFFICES} />
    </>
  );
}
