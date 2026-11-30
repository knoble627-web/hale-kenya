"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND, LOOKBOOK, PIECES, PROMISES, money } from "../../config";
import { Rail, img, type RailApi } from "./rail";
import { ProductView, type Source } from "./product";
import { Strip, Tiles, TryOn, Zoom } from "./sections";
import { Footer } from "./footer";

type Line = { id: string; size: string; qty: number };
type Open = { i: number; from: Source; origin: "rail" | HTMLElement | null };

const byId = (id: string) => PIECES.findIndex((p) => p.id === id);

export function Store() {
  const rail = useRef<RailApi | null>(null);
  const bagBtn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [bag, setBag] = useState<Line[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const count = bag.reduce((n, l) => n + l.qty, 0);
  const total = bag.reduce((n, l) => n + l.qty * PIECES[byId(l.id)].price, 0);

  const openFromRail = useCallback((i: number) => setOpen({ i, from: rail.current?.measure(i) ?? null, origin: "rail" }), []);
  const openFrom = (i: number, el: HTMLElement | null) => setOpen({ i, from: el ? { rect: el.getBoundingClientRect(), angle: 0 } : null, origin: el });

  const back = (i: number): Source => {
    if (!open) return null;
    if (open.origin === "rail" || i !== open.i) return rail.current?.measure(i) ?? null;
    if (!open.origin) return null;
    const r = open.origin.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight ? { rect: r, angle: 0 } : null;
  };

  // the piece shrinks into the bag
  const add = (i: number, size: string, from: DOMRect) => {
    const p = PIECES[i];
    setBag((b) => {
      const hit = b.find((l) => l.id === p.id && l.size === size);
      return hit ? b.map((l) => (l === hit ? { ...l, qty: l.qty + 1 } : l)) : [...b, { id: p.id, size, qty: 1 }];
    });
    const to = bagBtn.current!.getBoundingClientRect();
    const ghost = document.createElement("img");
    ghost.src = img(`${p.id}-front.webp`);
    ghost.className = "fly-ghost";
    Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.appendChild(ghost);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
    gsap.timeline({ onComplete: () => ghost.remove() })
      .to(ghost, { x: dx, duration: 0.85, ease: "power2.inOut" }, 0)
      .to(ghost, { y: dy, duration: 0.85, ease: "back.in(1.1)" }, 0)
      .to(ghost, { scale: 0.06, duration: 0.85, ease: "power2.in" }, 0)
      .to(ghost, { autoAlpha: 0, duration: 0.15 }, 0.72)
      .fromTo(bagBtn.current, { scale: 1 }, { keyframes: { scale: [1, 1.22, 0.94, 1] }, duration: 0.5 }, 0.78);
  };

  const qty = (l: Line, d: number) => setBag((b) => b.flatMap((x) => (x === l ? (x.qty + d > 0 ? [{ ...x, qty: x.qty + d }] : []) : [x])));

  // lookbook and promises, revealed on scroll
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".lb-word", { xPercent: 6 }, { xPercent: -22, ease: "none", scrollTrigger: { trigger: ".lb", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".lb-model", { y: 90, scale: 0.94 }, { y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".lb", start: "top bottom", end: "top 15%", scrub: true } });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.fromTo(el.children, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: el, start: "top 82%" } }));
    });
    // the rail sets its own height once it has measured the screen; re-measure every trigger below it when the page grows
    let t = 0;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 120); });
    ro.observe(document.body);
    return () => { ro.disconnect(); clearTimeout(t); ctx.revert(); };
  }, []);

  useEffect(() => {
    if (!bagOpen) return;
    document.documentElement.classList.add("is-locked");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setBagOpen(false);
    addEventListener("keydown", onKey);
    return () => { removeEventListener("keydown", onKey); if (!open) document.documentElement.classList.remove("is-locked"); };
  }, [bagOpen, open]);

  const look = LOOKBOOK.look[0];
  const lookPiece = PIECES[byId(look.id)];
  const toFree = Math.max(0, BRAND.freeShippingOver - total);

  return (
    <>
      <header className="hd">
        <a className="hd-mark" href="#rail">{BRAND.name}</a>
        <nav className="hd-nav" aria-label="Main">
          {BRAND.nav.map((n) => <a key={n} href={`#${n.toLowerCase()}`}>{n}</a>)}
        </nav>
        <button ref={bagBtn} type="button" className="hd-bag" onClick={() => setBagOpen(true)}>
          Bag <span className={count ? "is-full" : ""}>{count}</span>
        </button>
      </header>

      <main>
        <Rail onOpen={openFromRail} hidden={open?.origin === "rail" ? open.i : null} apiRef={rail} />

        <TryOn onView={openFrom} />
        <Tiles onView={openFrom} />

        <section id="lookbook" className="lb" aria-label="Lookbook">
          <div className="lb-word" aria-hidden>{LOOKBOOK.title.join(" ")}</div>
          <div className="lb-grid">
            <div className="lb-copy" data-reveal>
              <p className="eyebrow">{LOOKBOOK.eyebrow}</p>
              <h2>{LOOKBOOK.title[0]}<br /><em>{LOOKBOOK.title[1]}</em></h2>
              <p>{LOOKBOOK.body}</p>
            </div>
            <figure className="lb-figure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="lb-model" src={img("model.webp")} alt="A man in a black suit, white shirt and gold paisley tie, carrying a black briefcase" />
              <i className="lb-floor" aria-hidden />
              <button type="button" className="lb-dot" style={{ left: `${look.x}%`, top: `${look.y}%` }} onClick={(e) => openFrom(byId(look.id), e.currentTarget)} aria-label={`View the ${lookPiece.name}`}>
                <i />
                <span>{lookPiece.name} — {money(lookPiece.price)}</span>
              </button>
            </figure>
            <div className="lb-shop" data-reveal>
              <p className="eyebrow">Shop the look</p>
              <button type="button" className="lb-card" onClick={(e) => openFrom(byId(look.id), e.currentTarget.querySelector("img")!)}>
                <span className="lb-thumb" style={{ background: lookPiece.tint }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(`${lookPiece.id}-front.webp`)} alt="" />
                </span>
                <span className="lb-meta">
                  <b>{lookPiece.name}</b>
                  <em>{lookPiece.colour} · {lookPiece.fabric}</em>
                  <span>{money(lookPiece.price)} <u>View</u></span>
                </span>
              </button>
            </div>
          </div>
        </section>

        <Zoom onView={openFrom} />
        <Strip onView={openFrom} />

        <section id="studio" className="pr" aria-label="Our promises">
          <div className="pr-grid" data-reveal>
            {PROMISES.map((p) => (
              <div key={p.n} className="pr-item">
                <span>{p.n}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer onView={openFrom} />

      {open && (
        <ProductView
          key={open.from ? "o" : "f"}
          index={open.i}
          from={open.from}
          back={back}
          onNav={(i) => { setOpen((o) => (o ? { ...o, i } : o)); rail.current?.focus(i); }}
          onClosed={() => setOpen(null)}
          onAdd={add}
        />
      )}

      <div className={`bag${bagOpen ? " is-open" : ""}`} aria-hidden={!bagOpen}>
        <div className="bag-dim" onClick={() => setBagOpen(false)} />
        <aside className="bag-panel" role="dialog" aria-label="Your bag">
          <div className="bag-head">
            <h2>Your bag <span>{count}</span></h2>
            <button type="button" onClick={() => setBagOpen(false)} aria-label="Close bag">✕</button>
          </div>
          <div className="bag-ship">
            <p>{toFree > 0 ? <>You are {money(toFree)} away from free shipping</> : <>Shipping is on us</>}</p>
            <i><span style={{ transform: `scaleX(${Math.min(1, total / BRAND.freeShippingOver)})` }} /></i>
          </div>
          <ul className="bag-list">
            {bag.length === 0 && <li className="bag-empty">Nothing here yet. Take something off the rail.</li>}
            {bag.map((l) => {
              const p = PIECES[byId(l.id)];
              return (
                <li key={l.id + l.size}>
                  <span className="bag-thumb" style={{ background: p.tint }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img(`${p.id}-front.webp`)} alt="" />
                  </span>
                  <div className="bag-meta">
                    <b>{p.name}</b>
                    <em>{p.colour} · Size {l.size}</em>
                    <div className="bag-qty">
                      <button type="button" onClick={() => qty(l, -1)} aria-label="One less">−</button>
                      <span>{l.qty}</span>
                      <button type="button" onClick={() => qty(l, 1)} aria-label="One more">+</button>
                    </div>
                  </div>
                  <span className="bag-price">{money(p.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <div className="bag-foot">
            <p><span>Subtotal</span><b>{money(total)}</b></p>
            <button type="button" disabled={!bag.length}>Checkout</button>
            <small>Taxes and shipping worked out at checkout</small>
          </div>
        </aside>
      </div>
    </>
  );
}
