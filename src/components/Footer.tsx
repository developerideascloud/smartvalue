import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, CONTACT, LINKS, SOCIAL, categoryHref } from "@/lib/site";
import { FooterNav } from "./FooterNav";
import { SocialIcon } from "./Icon";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Products", links: [...CATEGORIES.map((c) => ({ label: c.name, href: categoryHref(c.slug) })), { label: "Products price list", href: "/products-price-list" }] },
  {
    title: "SmartValue", links: [
      { label: "About Us", href: "/about-us" }, { label: "Smart Opportunity", href: "/smart-opportunity" }, { label: "CSR Activity", href: "/csr-activity" },
      { label: "Awards", href: "/awards" }, { label: "Training Schedule", href: "/training-schedule" }, { label: "Blog", href: "/blog" }, { label: "FAQ", href: "/faq" }, { label: "Contact", href: "/contact" }, { label: "Branch Offices", href: "/contact#branches" },
    ],
  },
  {
    title: "Associates", links: [
      { label: "Download Center", href: "/download-center" }, { label: "Update KYC", href: LINKS.kyc }, { label: "Delisted Direct Seller", href: "/delisted-direct-seller" },
      { label: "Grievance", href: "/grievance" }, { label: "Loyalty card registration", href: LINKS.loyalty }, { label: "Login", href: LINKS.login }, { label: "Register", href: LINKS.register },
    ],
  },
];

export function Footer() {
  return (
    <footer className="on-dark bg-evergreen text-ivory">
      <div data-footer className="wrap grid grid-cols-2 gap-x-6 gap-y-12 pt-16 pb-12 md:gap-x-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr] home:max-md:grid-cols-1 home:max-md:gap-y-0 home:pt-14 home:pb-10 home:md:max-lg:grid-cols-3 home:lg:pt-20 home:lg:pb-14">
        <div className="col-span-2 lg:col-span-1 home:max-md:col-span-1 home:max-md:mb-8 home:md:max-lg:col-span-3">
          <Link href="/" aria-label="SmartValue home" className="inline-block py-2"><Image src="/images/smartvalue-footer-white.webp" alt="SmartValue" width={1320} height={184} unoptimized className="h-auto w-[170px] md:w-[220px]" /></Link>
          <h2 className="mt-9 text-xl">Smart Care</h2>
          <ul className="mt-3 grid gap-1 text-ivory/85">
            <li>Toll free: <a className="foot-link font-semibold text-ivory" href={CONTACT.tollFreeHref}>{CONTACT.tollFree}</a></li>
            <li>Landline: <a className="foot-link font-semibold text-ivory" href={CONTACT.landlineHref}>{CONTACT.landline}</a></li>
            <li>Email: <a className="foot-link font-semibold text-ivory" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li>{CONTACT.hours}</li>
          </ul>
          <h2 className="mt-8 text-xl">Registered address</h2>
          <address className="mt-3 text-ivory/85 not-italic">{CONTACT.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
        </div>
        {COLUMNS.map((c) => (
          <FooterNav key={c.title} {...c} />
        ))}
      </div>
      <div className="border-t border-ivory/15">
        <div className="wrap flex flex-col gap-4 py-6 text-sm text-ivory/85 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} SmartValue. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6">
            <li><Link href="/privacy-policy" className="foot-link inline-block py-2">Privacy Policy</Link></li>
            <li><Link href="/disclaimer" className="foot-link inline-block py-2">Disclaimer</Link></li>
          </ul>
          <ul className="-ml-2.5 flex md:ml-0">
            {SOCIAL.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener" aria-label={s.name} className="chrome-lift grid h-11 w-11 place-items-center hover:text-gold home:rounded-full home:transition-colors home:duration-200 home:hover:bg-gold home:hover:text-evergreen"><SocialIcon name={s.name} /></a></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
