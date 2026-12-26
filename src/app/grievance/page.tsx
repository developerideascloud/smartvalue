import type { Metadata } from "next";
import { GrievanceForm } from "@/components/GrievanceForm";
import { PageHead } from "@/components/PageHead";
import { OFFICERS } from "@/lib/site";

export const metadata: Metadata = { title: "Grievance", description: "Contact SmartValue’s compliance, grievance and nodal officers.", alternates: { canonical: "/grievance" } };
export default function Page() {
  return (
    <>
      <PageHead title="Grievance" lead="Write to the officer responsible for your concern, or call them directly." crumbs={[{ label: "Contact", href: "/contact" }]} />
      <div className="wrap grid gap-x-20 gap-y-12 py-12 lg:grid-cols-[7fr_5fr] lg:py-20">
        <section><h2 className="mb-7 text-h2">Grievance redressal form</h2><GrievanceForm /></section>
        <section><h2 className="sr-only">Officers</h2>
          <ul className="border-t border-line">{OFFICERS.map((o) => (
            <li key={o.email} className="border-b border-line py-6"><h3 className="text-h3">{o.role}</h3><p className="mt-1">{o.name}</p>
              <p className="mt-2"><a className="link inline-block py-1" href={`tel:${o.phone.replace("-", "")}`}>{o.phone}</a></p><p><a className="link inline-block py-1" href={`mailto:${o.email}`}>{o.email}</a></p></li>
          ))}</ul>
        </section>
      </div>
    </>
  );
}
