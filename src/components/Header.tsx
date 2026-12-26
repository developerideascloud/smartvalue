"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CONTACT, LINKS, NAV, SOCIAL, categoryHref, type NavItem } from "@/lib/site";
import { Dialog } from "./Dialog";
import { Icon, SocialIcon } from "./Icon";
import { Logo } from "./Logo";

/** The homepage has its own header motion and slimmer bars; every other page keeps the standard header. */
function SearchForm({ dark, id, autoFocus }: { dark?: boolean; id: string; autoFocus?: boolean }) {
  return (
    <form action="/search" role="search" aria-label="Site search" className="relative w-full">
      <label htmlFor={id} className="sr-only">Search products and articles</label>
      <input id={id} name="q" type="search" required autoFocus={autoFocus} placeholder="Search products"
        className={dark ? "h-8 w-full rounded-sm border border-ivory/40 bg-transparent pr-9 pl-3 text-sm text-ivory placeholder:text-ivory/75" : "field pr-12"} />
      <button type="submit" aria-label="Search" className={`absolute inset-y-0 right-0 grid place-items-center ${dark ? "w-9" : "w-12"}`}><Icon name="search" size={dark ? 16 : 20} /></button>
    </form>
  );
}

function MegaMenu({ item, home }: { item: NavItem; home: boolean }) {
  return (
    <div className={`wrap grid grid-cols-[minmax(200px,1fr)_4fr] gap-12 ${home ? "chrome-cascade py-9" : "py-10"}`}>
      <div>
        <p className="font-display text-2xl leading-tight">Products</p>
        <ul className="mt-5 grid gap-1">
          {item.children!.map((c) => <li key={c.href}><Link href={c.href} className="link inline-block py-1.5">{c.label}</Link></li>)}
          <li><a href={LINKS.store} target="_blank" rel="noopener" className="link inline-flex items-center gap-2 py-1.5">Buy on Smart Direct <Icon name="external" size={15} /></a></li>
        </ul>
      </div>
      <ul className="grid grid-cols-3 gap-x-8 gap-y-4">
        {CATEGORIES.map((c) => (
          <li key={c.slug}>
            <Link href={categoryHref(c.slug)} className="zoom flex items-center gap-4 rounded-sm font-semibold hover:text-forest">
              <span className="block h-[60px] w-[84px] flex-none overflow-hidden rounded-sm bg-sage">
                {c.image && <Image src={c.image} alt="" width={84} height={72} quality={70} className="zoom-img h-full w-full object-cover object-top" />}
                {!c.image && <span className="grid h-full place-items-center text-forest"><Icon name="file" /></span>}
              </span>
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileMenu({ onClose, home }: { onClose: () => void; home: boolean }) {
  return (
    <Dialog label="Menu" onClose={onClose} exit={home ? 200 : 0} className="drawer mr-0 ml-auto h-dvh w-[min(100%,420px)] overflow-y-auto overscroll-contain bg-ivory text-ink">
      <div className="flex min-h-full flex-col">
        <div className={`sticky top-0 z-10 flex ${home ? "h-16" : "h-[72px]"} items-center justify-between border-b border-line bg-ivory px-5`}>
          <Logo className="w-[172px]" />
          <button type="button" data-close aria-label="Close menu" className="grid h-11 w-11 place-items-center">{home ? <span className="burger burger-x" aria-hidden="true"><span /><span /><span /></span> : <Icon name="close" size={24} />}</button>
        </div>
        <div className="px-5 pt-5"><SearchForm id="q-mobile" /></div>
        <nav aria-label="Mobile" className="px-5 py-4">
          <ul className={home ? "chrome-cascade" : undefined}>
            {NAV.map((item) => (
              <li key={item.label} className="border-b border-line">
                {item.children ? (
                  <details name="mobile-nav" className="group">
                    <summary className="flex min-h-14 list-none items-center justify-between text-lg font-semibold [&::-webkit-details-marker]:hidden">
                      {item.label}<Icon name="down" className="transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="pb-4">
                      {[...item.children, ...(item.mega ? CATEGORIES.map((c) => ({ label: c.name, href: categoryHref(c.slug) })) : [])].map((c) => (
                        <li key={c.href}><Link href={c.href} onClick={onClose} className="flex min-h-11 items-center border-l-2 border-gold/60 pl-4 text-muted">{c.label}</Link></li>
                      ))}
                    </ul>
                  </details>
                ) : <Link href={item.href} onClick={onClose} className="flex min-h-14 items-center text-lg font-semibold">{item.label}</Link>}
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto grid gap-3 px-5 pt-2 pb-8">
          <div className="grid grid-cols-2 gap-3">
            <a href={LINKS.login} className="btn btn-quiet">Login</a>
            <a href={LINKS.register} className="btn">Register</a>
          </div>
          <a href={LINKS.loyalty} className="link py-2 text-center text-sm">Loyalty card registration</a>
          <a href={CONTACT.tollFreeHref} className="flex min-h-11 items-center justify-center gap-2 font-semibold"><Icon name="phone" size={18} />Toll free {CONTACT.tollFree}</a>
          <ul className="flex justify-center gap-1">
            {SOCIAL.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener" aria-label={s.name} className="grid h-11 w-11 place-items-center text-forest"><SocialIcon name={s.name} /></a></li>)}
          </ul>
        </div>
      </div>
    </Dialog>
  );
}

export function Header() {
  const path = usePathname();
  const home = path === "/";
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [compact, setCompact] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  const nav = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  if (path !== lastPath) { setLastPath(path); setOpen(null); setMenu(false); setSearch(false); }

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      nav.current?.querySelector<HTMLElement>("li:focus-within > button")?.focus();
      setOpen(null);
    };
    const onDown = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setOpen(null); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const hover = (e: React.PointerEvent, label: string | null, delay: number) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(label), delay);
  };
  const isCurrent = (i: NavItem) => i.href === "/" ? path === "/" :
    path === i.href || !!i.children?.some((c) => path === c.href) || (!!i.mega && /^\/product/.test(path));

  return (
    <>
      <section aria-label="Support and account" className="on-dark hidden bg-evergreen text-sm text-ivory nav:block">
        <div className={`wrap flex ${home ? "h-10" : "h-11"} items-center gap-6`}>
          <ul className="-ml-2 flex">
            {SOCIAL.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener" aria-label={s.name} className={`grid h-9 w-9 place-items-center hover:text-gold ${home ? "chrome-lift" : ""}`}><SocialIcon name={s.name} /></a></li>)}
          </ul>
          <a href={CONTACT.tollFreeHref} className="flex items-center gap-2 hover:text-gold"><Icon name="phone" size={15} />Toll free {CONTACT.tollFree}</a>
          <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-gold"><Icon name="mail" size={15} />{CONTACT.email}</a>
          <div className={`ml-auto ${home ? "w-48 transition-[width] duration-300 ease-out-soft focus-within:w-72" : "w-56"}`}><SearchForm dark id="q-top" /></div>
          <a href={LINKS.loyalty} className="hover:text-gold">Loyalty card</a>
          <a href={LINKS.login} className="font-semibold hover:text-gold">Login</a>
          <a href={LINKS.register} className={`rounded-sm bg-ivory px-4 font-semibold text-evergreen ${home ? "chrome-fill py-1" : "py-1.5 hover:bg-white"}`}>Register</a>
        </div>
      </section>

      <header className={`sticky top-0 z-40 ${home ? "h-16" : "h-[72px]"}`} onPointerLeave={(e) => hover(e, null, 160)}>
        <div className={`relative border-b bg-ivory transition-[border-color,box-shadow] duration-300 ${compact ? "border-transparent shadow-[0_6px_24px_-14px_rgb(9_44_32/0.45)]" : "border-line"}`}>
          <div className={`wrap flex items-center justify-between gap-6 transition-[height] duration-300 ${home ? (compact ? "h-14" : "h-16") : compact ? "h-[60px]" : "h-[72px]"}`}>
            <Link href="/" aria-label="SmartValue home" className="flex-none"><Logo className={`transition-[width] duration-300 ${compact ? "w-[168px]" : home ? "w-[180px] xl:w-[204px]" : "w-[180px] xl:w-[208px]"}`} /></Link>
            <nav ref={nav} aria-label="Main" className="hidden nav:block">
              <ul className="flex items-center">
                {NAV.map((item, i) => {
                  const order = { "--i": i } as React.CSSProperties;
                  const active = isCurrent(item);
                  const cls = `relative flex h-11 items-center gap-1 whitespace-nowrap px-2.5 text-[0.9375rem] font-semibold after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-brand after:transition-transform after:duration-300 hover:text-forest ${active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"}`;
                  if (!item.children) return <li key={item.label} className="nav-in" style={order} onPointerEnter={(e) => hover(e, null, 80)}><Link href={item.href} className={cls} aria-current={path === item.href ? "page" : undefined}>{item.label}</Link></li>;
                  const isOpen = open === item.label;
                  return (
                    <li key={item.label} className={`nav-in ${item.mega ? "" : "relative"}`} style={order} onPointerEnter={(e) => hover(e, item.label, 80)}
                      onBlur={(e) => { if (isOpen && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}>
                      <button type="button" className={cls} aria-expanded={isOpen} onClick={() => { clearTimeout(timer.current); setOpen(isOpen ? null : item.label); }}>
                        {item.label}<Icon name="down" size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      {isOpen && (item.mega
                        ? <div className={`${home ? "chrome-drop" : "panel-in"} absolute inset-x-0 top-full border-t border-line bg-ivory shadow-[0_24px_40px_-24px_rgb(9_44_32/0.4)]`}><MegaMenu item={item} home={home} /></div>
                        : (
                          <ul className={`${home ? "chrome-drop chrome-cascade" : "panel-in"} absolute top-full left-0 min-w-64 border-t-2 border-gold bg-white py-3 shadow-[0_20px_36px_-20px_rgb(9_44_32/0.4)]`}>
                            {item.children.map((c) => <li key={c.href}><Link href={c.href} aria-current={path === c.href ? "page" : undefined} className="block px-5 py-2.5 text-[0.9375rem] font-medium hover:bg-sage aria-[current=page]:text-brand">{c.label}</Link></li>)}
                          </ul>
                        ))}
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="flex nav:hidden">
              <button type="button" onClick={() => setSearch(true)} aria-label="Search" className="grid h-11 w-11 place-items-center"><Icon name="search" size={22} /></button>
              <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" aria-haspopup="dialog" className="-mr-2 grid h-11 w-11 place-items-center">{home ? <span className="burger" aria-hidden="true"><span /><span /><span /></span> : <Icon name="menu" size={24} />}</button>
            </div>
          </div>
        </div>
      </header>
      {menu && <MobileMenu home={home} onClose={() => setMenu(false)} />}
      {search && (
        <Dialog label="Search" onClose={() => setSearch(false)} className="mt-0 w-full bg-ivory p-5">
          <div className="flex items-center gap-2">
            <SearchForm id="q-dialog" autoFocus />
            <button type="button" aria-label="Close search" onClick={() => setSearch(false)} className="grid h-11 w-11 flex-none place-items-center"><Icon name="close" size={24} /></button>
          </div>
        </Dialog>
      )}
    </>
  );
}
