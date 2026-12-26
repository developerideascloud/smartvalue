import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { LINKS } from "@/lib/site";

export const metadata: Metadata = { title: "About Us", description: "Who we are: SmartValue’s vision, mission and a message from the Managing Director.", alternates: { canonical: "/about-us" } };
export default function Page() {
  return (
    <>
      <PageHead title="Who we are" lead="SmartValue is much more than a company. It is a revolutionary idea that has transcended itself beyond the ordinary." />
      <section className="section">
        <div className="wrap grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-sm" data-reveal><Image src="/images/world/stage-kolkata.webp" alt="SmartValue leaders on stage at Vijayee Bhav 2026 in Kolkata" width={2000} height={1334} sizes="(min-width: 1024px) 46vw, 92vw" quality={80} className="h-auto w-full" /></div>
          <div>
            <h2 className="text-h2">What makes us unique</h2>
            <p className="mt-6">SmartValue is a commitment that is bringing a positive change in the lives of people it touches, through genuine quality products that are value for money and by opening career-oriented opportunities for motivated youth. Through sheer dedication to this idea, the company has a notable presence in the market and has become a household name.</p>
            <p className="mt-4">The company’s interests lie in education, health and wellness, personal care, home care and lifestyle. It has also earned a reputation in direct selling for conscious efforts in promoting IT education and health awareness.</p>
          </div>
        </div>
      </section>
      <section className="section on-dark bg-forest text-ivory">
        <div className="wrap grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <div>
            <h2 className="text-h2">Our vision</h2>
            <p className="mt-6 font-display text-[clamp(1.25rem,1.1rem+0.8vw,1.75rem)] leading-snug text-gold">“To be a reputed institute of smart people who add value across generations.”</p>
            <ul className="mt-6 grid list-disc gap-2 pl-5 text-ivory/90 marker:text-gold"><li>To transform Citizen to Smartizen and Healthizen.</li><li>To provide quality products.</li><li>To develop personality and communication skills with the help of educational books and DVDs.</li></ul>
          </div>
          <div><h2 className="text-h2">Our mission</h2><p className="mt-6 font-display text-[clamp(1.25rem,1.1rem+0.8vw,1.75rem)] leading-snug text-gold">“SmartValue is dedicated to spread knowledge in the society and help people choose value-for-money products for healthy and better living.”</p></div>
        </div>
      </section>
      <section className="section bg-white">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
          <h2 className="text-h2">SmartValue at a glance</h2>
          <ul className="border-t border-line text-lead">
            <li className="border-b border-line py-5">One of the leading direct selling organisations in India, selling health and wellness, personal and beauty care, home care, lifestyle and agriculture products, and educational books and DVDs.</li>
            <li className="border-b border-line py-5">An ISO 9001:2015 certified company. <a href={LINKS.iso} target="_blank" rel="noopener" className="link">View the certificate</a></li>
            <li className="border-b border-line py-5">A strong network across 500 cities.</li>
            <li className="border-b border-line py-5">More than 100 high quality, value-for-money products.</li>
            <li className="border-b border-line py-5">Managed by professionals with different industry experience, from institutes like IIT and top management institutes of India.</li>
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
          <div><Image src="https://smartvalue.biz/wp-content/uploads/2021/09/msg-head.jpg" alt="Message from the Managing Director, Mr. S Krishnamourthy" width={682} height={308} sizes="(min-width: 1024px) 38vw, 92vw" quality={80} className="h-auto w-full rounded-sm" /></div>
          <div className="prose-sv">
            <h2 className="mb-6 text-h2">A message from the Managing Director</h2>
            <p>Dear All,</p>
            <p className="mt-4">You have been an asset to the company every single day, making all its endeavors happen and SmartValue grow over the years since its inception. We are so proud to have you all as a part of our work family.</p>
            <p className="mt-4">We admire your hard work and dedication and look up to your out-of-the-box ability to make our presence become inevitable to the mass and make our products fond to them. Our ever-expanding and evolving product portfolio and quality-standard products not only change people’s life and lifestyle but also add value to them.</p>
            <p className="mt-4">Let us all at SmartValue take this oath to never settle for just enough and add value to people’s life and health with the goodness of our value-for-money products. The three most important words a true SmartValue Star can say to oneself are: Yes, I Can.</p>
            <p className="mt-4">My wish for you all is to Aim Big and Fly High. May success, happiness and good fortune be with you always!</p>
            <p className="mt-6 font-semibold">Mr. S Krishnamourthy</p><p className="text-muted">Managing Director</p>
            <Link href="/smart-opportunity" className="btn mt-8 !text-white !no-underline">See the Smart Opportunity</Link>
          </div>
        </div>
      </section>
    </>
  );
}
