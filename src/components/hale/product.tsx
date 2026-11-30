"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BRAND, PIECES, RAIL, money } from "../../config";
import { HOOK, img } from "./rail";

export type Source = { rect: DOMRect; angle: number } | null;

type Props = {
  index: number;
  /** where the garment was when it was tapped (null: it fades in) */
  from: Source;
  /** where it should fly back to when closed */
  back: (i: number) => Source;
  onNav: (i: number) => void;
  onClosed: () => void;
  onAdd: (i: number, size: string, rect: DOMRect) => void;
};

export function ProductView({ index, from, back, onNav, onClosed, onAdd }: Props) {
  const p = PIECES[index];
  const root = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const rot = useRef(0);
  const busy = useRef(true);
  const first = useRef(true);
  const dir = useRef(1);
  const [side, setSide] = useState<"front" | "back">("front");
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [warn, setWarn] = useState(false);

  // ── open: the garment flies from the rail into the room ──
  useLayoutEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; } });
    tl.fromTo(".pv-bg", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 0);
    if (from && !reduce) {
      const end = fly.current!.getBoundingClientRect();
      tl.fromTo(fly.current, { x: from.rect.left - end.left, y: from.rect.top - end.top, scale: from.rect.width / end.width },
        { x: 0, y: 0, scale: 1, duration: 1.05, ease: "power4.inOut" }, 0);
      // lifted off the hook: it stops swinging and rises a touch before it flies
      tl.fromTo(tilt.current, { rotation: from.angle, y: 0 }, { rotation: 0, duration: 0.5, ease: "power2.out" }, 0);
    } else {
      tl.fromTo(fly.current, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0);
    }
    tl.fromTo(".pv-line", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.inOut" }, 0.35);
    tl.fromTo(".pv-shadow", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.7);
    tl.fromTo(info.current!.querySelectorAll(".pv-in"), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.05 }, 0.45);
    tl.fromTo(".pv-chrome", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.6);
    document.documentElement.classList.add("is-locked");
    return () => { tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => document.documentElement.classList.remove("is-locked"), []);

  // ── moving to the next or previous piece: the new one swings in from the side ──
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    rot.current = 0;
    gsap.set(turn.current, { rotationY: 0 });
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; } });
    tl.fromTo(fly.current, { xPercent: dir.current * 60, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.75, ease: "power3.out" }, 0);
    tl.fromTo(tilt.current, { rotation: dir.current * -9 }, { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.35)" }, 0);
    tl.fromTo(info.current!.querySelectorAll(".pv-in"), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", stagger: 0.04 }, 0.1);
    return () => { tl.kill(); };
  }, [index]);

  const go = (d: number) => {
    if (busy.current || p.offRail) return; // pieces off the rail have no next or previous
    busy.current = true; dir.current = d;
    const n = (index + d + RAIL.length) % RAIL.length;
    gsap.timeline({ onComplete: () => { setSide("front"); setSize(null); setAdded(false); onNav(n); } })
      .to(fly.current, { xPercent: -d * 60, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0)
      .to(info.current!.querySelectorAll(".pv-in"), { y: -12, autoAlpha: 0, duration: 0.3, ease: "power2.in", stagger: 0.02 }, 0);
  };

  // ── close: back onto the rail ──
  const close = () => {
    if (busy.current) return;
    busy.current = true;
    const to = back(index);
    const tl = gsap.timeline({ onComplete: onClosed });
    tl.to(info.current!.querySelectorAll(".pv-in"), { y: 16, autoAlpha: 0, duration: 0.35, ease: "power2.in", stagger: 0.02 }, 0);
    tl.to(".pv-chrome, .pv-shadow", { autoAlpha: 0, duration: 0.3 }, 0);
    tl.to(".pv-line", { scaleX: 0, duration: 0.5, ease: "power3.in" }, 0);
    tl.to(turn.current, { rotationY: Math.round(rot.current / 360) * 360, duration: 0.5, ease: "power2.inOut" }, 0);
    if (to) {
      const end = fly.current!.getBoundingClientRect();
      gsap.set(fly.current, { x: 0, y: 0, scale: 1 });
      const base = fly.current!.getBoundingClientRect();
      gsap.set(fly.current, { x: end.left - base.left, y: end.top - base.top, scale: end.width / base.width });
      tl.to(fly.current, { x: to.rect.left - base.left, y: to.rect.top - base.top, scale: to.rect.width / base.width, duration: 0.95, ease: "power4.inOut" }, 0.1);
    } else {
      tl.to(fly.current, { autoAlpha: 0, y: 40, duration: 0.5, ease: "power2.in" }, 0.1);
    }
    tl.to(".pv-bg", { autoAlpha: 0, duration: 0.55, ease: "power2.inOut" }, 0.45);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  // ── turning it around: a button, or drag the garment sideways ──
  const spinTo = (deg: number) => {
    rot.current = deg;
    gsap.to(turn.current, { rotationY: deg, duration: 1, ease: "power3.inOut" });
    gsap.fromTo(tilt.current, { rotation: 0 }, { keyframes: { rotation: [0, -2.4, 1.6, -0.6, 0] }, duration: 1.4, ease: "none" });
    setSide(Math.round(deg / 180) % 2 === 0 ? "front" : "back");
  };
  const show = (s: "front" | "back") => {
    if (s === side) return;
    spinTo(rot.current + 180);
  };
  useEffect(() => {
    const el = turn.current!;
    let start: { x: number; r: number } | null = null, moved = false;
    const down = (e: PointerEvent) => { start = { x: e.clientX, r: rot.current }; moved = false; el.setPointerCapture(e.pointerId); gsap.killTweensOf(el); };
    const move = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 4) moved = true;
      rot.current = start.r + dx * 0.5;
      gsap.set(el, { rotationY: rot.current });
      setSide(Math.round(rot.current / 180) % 2 === 0 ? "front" : "back");
    };
    const up = () => {
      if (!start) return;
      start = null;
      const snap = Math.round(rot.current / 180) * 180;
      if (!moved) { spinTo(rot.current + 180); return; }
      rot.current = snap;
      gsap.to(el, { rotationY: snap, duration: 0.8, ease: "elastic.out(1, 0.6)" });
      setSide(Math.round(snap / 180) % 2 === 0 ? "front" : "back");
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, []);

  const add = () => {
    if (!size) {
      setWarn(true);
      gsap.fromTo(sizesRef.current, { x: 0 }, { keyframes: { x: [0, -8, 7, -5, 3, 0] }, duration: 0.45, ease: "none" });
      return;
    }
    onAdd(index, size, turn.current!.getBoundingClientRect());
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const n = String(index + 1).padStart(2, "0");
  return (
    <div ref={root} className="pv" role="dialog" aria-modal="true" aria-label={`${p.name} in ${p.colour}`}>
      <div className="pv-bg" style={{ background: p.tint }} onClick={close} />
      <div className="pv-stage">
        <div className="pv-line" aria-hidden />
        <div ref={fly} className="pv-fly">
          <div ref={tilt} className="pv-tilt" style={{ transformOrigin: `${HOOK.x * 100}% ${HOOK.y * 100}%` }}>
            <div ref={turn} className="pv-turn" title="Drag to turn it around">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pv-face" src={img(`${p.id}-front.webp`)} alt={`${p.name}, front`} draggable={false} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pv-face pv-back" src={img(`${p.id}-back.webp`)} alt={`${p.name}, back`} draggable={false} />
            </div>
          </div>
          <div className="pv-shadow" aria-hidden />
        </div>
        <div className="pv-chrome pv-turnbar">
          <div className="pv-seg" role="group" aria-label="View">
            <button type="button" aria-pressed={side === "front"} onClick={() => show("front")}>Front</button>
            <button type="button" aria-pressed={side === "back"} onClick={() => show("back")}>Back</button>
            <i style={{ transform: `translateX(${side === "front" ? 0 : 100}%)` }} aria-hidden />
          </div>
          <span className="pv-tip">or drag to turn</span>
        </div>
      </div>

      <div ref={info} className="pv-info">
        <div className="pv-scroll">
          <p className="pv-in pv-eyebrow">{p.offRail ? "Lookbook" : `${n} / ${String(RAIL.length).padStart(2, "0")}`} — {p.kind}</p>
          <h2 className="pv-in pv-name">{p.name} <em>in {p.colour}</em></h2>
          <p className="pv-in pv-price">{money(p.price)}</p>
          <p className="pv-in pv-blurb">{p.blurb}</p>
          <div className="pv-in pv-sizehead">
            <span>Size</span>
            <span className={warn && !size ? "is-warn" : ""}>{size ? `${size} selected` : warn ? "Pick a size first" : "Fits true to size"}</span>
          </div>
          <div ref={sizesRef} className="pv-in pv-sizes">
            {p.sizes.map((s) => {
              const out = p.soldOut?.includes(s);
              return (
                <button key={s} type="button" disabled={out} aria-pressed={size === s} onClick={() => { setSize(s); setWarn(false); }} className={out ? "is-out" : ""}>
                  {s}
                </button>
              );
            })}
          </div>
          <button type="button" className={`pv-in pv-add${added ? " is-added" : ""}`} onClick={add}>
            <span>{added ? "Added to bag" : "Add to bag"}</span>
            <span>{money(p.price)}</span>
          </button>
          <p className="pv-in pv-small">Free shipping over {money(BRAND.freeShippingOver)} · Returns in 30 days</p>
          <dl className="pv-in pv-specs">
            <div><dt>Fabric</dt><dd>{p.fabric}</dd></div>
            <div><dt>Fit</dt><dd>{p.fit}</dd></div>
            <div><dt>Made in</dt><dd>{p.made}</dd></div>
          </dl>
        </div>
      </div>

      <div className="pv-chrome pv-top">
        <button type="button" className="pv-close" onClick={close}>Back to the rail <i aria-hidden>✕</i></button>
      </div>
      {!p.offRail && (
        <div className="pv-chrome pv-nav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous piece">←</button>
          <button type="button" onClick={() => go(1)} aria-label="Next piece">→</button>
        </div>
      )}
    </div>
  );
}
