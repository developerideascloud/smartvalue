"use client";
import { useState } from "react";
import { OFFICERS } from "@/lib/site";

/** Prepares an email to the responsible officer. The visitor reviews and sends it from their own account. */
export function GrievanceForm() {
  const [opened, setOpened] = useState<string | null>(null);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const officer = OFFICERS.find((o) => o.topic === get("topic"))!;
    const body = `Name: ${get("name")}\nEmail: ${get("email")}\nMobile: ${get("phone")}\n\n${get("message")}`;
    window.location.href = `mailto:${officer.email}?subject=${encodeURIComponent(`Grievance: ${officer.topic}`)}&body=${encodeURIComponent(body)}`;
    setOpened(officer.email);
  };
  const label = "mb-1.5 block text-sm font-semibold";
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <label><span className={label}>Your name</span><input className="field" name="name" autoComplete="name" required /></label>
      <label><span className={label}>Your email</span><input className="field" name="email" type="email" autoComplete="email" required /></label>
      <label><span className={label}>Mobile number</span><input className="field" name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+ \-]{10,15}" title="10 digit mobile number" required /></label>
      <label><span className={label}>Subject</span><select className="field" name="topic" required defaultValue=""><option value="" disabled>Select subject</option>{OFFICERS.map((o) => <option key={o.topic}>{o.topic}</option>)}</select></label>
      <label className="sm:col-span-2"><span className={label}>Your message</span><textarea className="field min-h-36" name="message" required /></label>
      <div className="sm:col-span-2">
        <button className="btn w-full sm:w-auto">Prepare email</button>
        <p className="mt-3 text-sm text-muted" role="status">{opened ? `Your email app should now show a message to ${opened}. Press send there to submit it. If nothing opened, write to that address directly.` : "This opens your email app with the message addressed to the right officer. Nothing is sent until you press send."}</p>
      </div>
    </form>
  );
}
