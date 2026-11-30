"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BRAND, FOOTER, RAIL, money } from "../../config";
import { img } from "./rail";

type View = (i: number, el: HTMLElement | null) => void;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * The footer: every piece hangs on one last rail (brush past them and they
 * swing; tap one to open it), then a dark band with the links and the
 * name filled with a photograph that drifts under your pointer.
 */
export function Footer({ onView }: { onView: View }) {
  const band = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const swings = useRef<(HTMLSpanElement | null)[]>([]);
  const mark = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);

  // ── the closing rail ──
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = band.current!;
    const sw = RAIL.map((_, i) => ({ a: 0, w: 0, k: 0.02 + (i % 3) * 0.003, ph: i * 1.7 }));
    let raf = 0, on = false, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const f = clamp((now - last) / 16.67, 0.5, 3); last = now;
      sw.forEach((s, i) => {
        if (!reduce) for (let k = 0; k < Math.round(f); k++) { s.w += -s.k * s.a - 0.03 * s.w; s.a = clamp(s.a + s.w, -24, 24); }
        const node = swings.current[i];
        if (node) node.style.transform = `rotate(${reduce ? 0 : s.a + Math.sin(now * 0.0012 + s.ph) * 0.4}deg)`;
      });
    };
    // brushing past: every piece the pointer crosses is pushed the way it moved
    let px = -1;
    const move = (e: PointerEvent) => {
      const dx = px < 0 ? 0 : e.clientX - px; px = e.clientX;
      if (!dx) return;
      items.current.forEach((b, i) => {
        if (!b) return;
        const r = b.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom) return;
        const lo = Math.min(e.clientX, e.clientX - dx), hi = Math.max(e.clientX, e.clientX - dx);
        const cx = r.left + r.width / 2;
        if (cx >= lo - r.width * 0.3 && cx <= hi + r.width * 0.3) sw[i].w += clamp(dx, -40, 40) * 0.035;
      });
    };
    const leave = () => { px = -1; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    // they drop onto the rail the first time it comes into view
    let dropped = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
      if (e.isIntersecting && !dropped && !reduce) {
        dropped = true;
        items.current.forEach((b, i) => b && gsap.fromTo(b, { yPercent: -130, autoAlpha: 0 }, {
          yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "power3.in", delay: 0.1 + i * 0.07,
          onComplete: () => { sw[i].w += (i % 2 ? 1 : -1) * 1.6; },
        }));
      }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  // ── the name: filled with a photograph that drifts under the pointer, and wiped up into view ──
  useEffect(() => {
    const m = mark.current!, d = dark.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { x: 50, y: 45 }, to = { x: 50, y: 45 };
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      pos.x += (to.x - pos.x) * 0.06; pos.y += (to.y - pos.y) * 0.06;
      m.style.backgroundPosition = `${pos.x}% ${pos.y}%`;
    };
    const move = (e: PointerEvent) => {
      const r = d.getBoundingClientRect();
      to.x = 20 + ((e.clientX - r.left) / r.width) * 60;
      to.y = 25 + ((e.clientY - r.top) / r.height) * 50;
    };
    if (!reduce) { raf = requestAnimationFrame(loop); d.addEventListener("pointermove", move); }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!reduce) gsap.fromTo(m, { clipPath: "inset(100% 0 0 0)", y: 60 }, { clipPath: "inset(0% 0 0 0)", y: 0, duration: 1.4, ease: "power4.out" });
    }, { threshold: 0.2 });
    io.observe(m);
    return () => { cancelAnimationFrame(raf); d.removeEventListener("pointermove", move); io.disconnect(); };
  }, []);

  const N = RAIL.length;
  return (
    <footer className="ft">
      <div ref={band} className="fr">
        <div className="fr-head">
          <span>{FOOTER.railLine} — {String(N).padStart(2, "0")} pieces</span>
          <span className="fr-hint">Brush past them · tap one to open it</span>
        </div>
        <div className="fr-rail" style={{ "--n": N } as React.CSSProperties}>
          <i className="fr-bar" aria-hidden />
          {RAIL.map((p, i) => (
            <button key={p.id} ref={(b) => { items.current[i] = b; }} type="button" className="fr-item" onClick={(e) => onView(i, e.currentTarget.querySelector("img"))} aria-label={`${p.name} in ${p.colour}, ${money(p.price)}`}>
              <span ref={(s) => { swings.current[i] = s; }} className="fr-swing">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(`${p.id}-front.webp`)} alt="" draggable={false} loading="lazy" />
              </span>
              <span className="fr-tag"><b>{p.name}</b> {money(p.price)}</span>
            </button>
          ))}
        </div>
        <form className="fr-news" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <h2>{FOOTER.newsTitle[0]} <em>{FOOTER.newsTitle[1]}</em></h2>
          <p>{FOOTER.newsBody}</p>
          <label>
            <span className="sr">Email address</span>
            <input type="email" required placeholder="Your email" disabled={sent} />
            <button type="submit" disabled={sent}>{sent ? "You're on the list ✓" : "Sign up →"}</button>
          </label>
        </form>
      </div>

      <div ref={dark} className="fd">
        <div className="fd-grid">
          {FOOTER.columns.map((c) => (
            <div key={c.title}>
              <p>{c.title}</p>
              <ul>{c.links.map((l) => <li key={l}><a href="#rail">{l}</a></li>)}</ul>
            </div>
          ))}
          <div>
            <p>{FOOTER.visit.title}</p>
            <ul>{FOOTER.visit.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            <ul className="fd-social">{FOOTER.social.map((s) => <li key={s}><a href="#rail">{s} ↗</a></li>)}</ul>
          </div>
        </div>
        <div ref={mark} className="fd-mark" style={{ backgroundImage: `url(${img(FOOTER.markImage)})` }} aria-hidden>{BRAND.name}</div>
        <div className="fd-base">
          <span>© 2026 {BRAND.name} Studio</span>
          <span>{FOOTER.note}</span>
          <button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>Back to the rail ↑</button>
        </div>
      </div>
    </footer>
  );
}
