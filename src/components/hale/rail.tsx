"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BRAND, HERO, LOCAL_IMAGES, PIECES, RAIL, money } from "../../config";

const BASE = "https://smartduke.studio/demo/hale";
/** pictures in this project's public/img win; everything else falls back to the hosted demo pictures */
export const img = (file: string) => (LOCAL_IMAGES.includes(file) ? `/img/${file}` : `${BASE}/img/${file}`);

/** every garment picture is 760 × 917 with the hanger hook at the top centre */
export const IMG = { w: 760, h: 917 };
/** where the hook sits in the picture, as fractions — the garment hangs and turns around this point */
export const HOOK = { x: 0.493, y: 0.035 };

export type RailApi = {
  /** the unrotated box of garment i on screen (only the one facing you), and its current swing */
  measure: (i: number) => { rect: DOMRect; angle: number } | null;
  /** scroll so garment i is the one facing you */
  focus: (i: number) => void;
};

const N = RAIL.length;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeIO = (t: number) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
/** how far each piece turns away from you once it is back on the rack */
const SIDE = -64;
/** the gap behind the piece facing you, in rail steps */
const GAP = 2.4;

/**
 * The rack: a rail running from the front-left into the distance. The piece
 * at the front faces you; the rest hang side-on behind it, getting smaller.
 * Scrolling flips through the rack — the front piece swings off to the left
 * and the next one turns to face you.
 */
function layout(vw: number, vh: number) {
  const phone = vw < 760;
  const gh = phone ? Math.min(vh * 0.5, vw * 1.02) : Math.min(vh * 0.68, 760);
  const gw = (gh * IMG.w) / IMG.h;
  // where the front piece's hook sits on screen
  const ax = phone ? vw * 0.4 : vw * 0.27;
  const ay = phone ? vh * 0.15 : vh * 0.16;
  // one step along the rail: right, a little up, and away from you
  const step = { x: gw * (phone ? 0.15 : 0.16), y: -gh * 0.016, z: -gw * 0.34 };
  return { phone, gh, gw, ax, ay, step, vw, vh, persp: phone ? 900 : 1500 };
}

export function Rail({ onOpen, hidden, apiRef }: { onOpen: (i: number) => void; hidden: number | null; apiRef: React.RefObject<RailApi | null> }) {
  const section = useRef<HTMLElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const tick = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const cur = useRef(0);
  const [geo, setGeo] = useState<ReturnType<typeof layout> | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let g = layout(innerWidth, innerHeight);
    let top = 0;
    const measureTop = () => { top = section.current!.getBoundingClientRect().top + scrollY; };
    const span = () => section.current!.offsetHeight - innerHeight;
    const onResize = () => {
      const n = layout(innerWidth, innerHeight);
      if (n.vw === g.vw && Math.abs(n.vh - g.vh) < 120) return;
      g = n; setGeo(n); requestAnimationFrame(measureTop);
    };
    setGeo(g);
    requestAnimationFrame(measureTop);
    addEventListener("resize", onResize);

    // a point on the rail, u steps from the front hook
    const at = (u: number) => ({ x: g.step.x * u, y: g.step.y * u, z: g.step.z * u });

    let raf = 0, sm = 0, last = performance.now(), vel = 0, swing = 0, swingV = 0, shown = -1;
    const intro = { t: reduce ? 1 : 0 };
    // hover (mouse only): the piece under the cursor turns towards you and the
    // ones behind it part, like flicking through a real rack
    let hov = -1;
    const hv = new Float32Array(N);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const f = clamp((now - last) / 16.67, 0, 3); last = now;
      const p = clamp((scrollY - top) / Math.max(1, span()));
      const raw = p * (N - 1);
      const prev = sm;
      sm = reduce ? raw : sm + (raw - sm) * (1 - Math.pow(1 - 0.1, f));
      vel = sm - prev;
      // each piece rests facing you for a moment before the next one turns
      const k = Math.min(N - 2, Math.floor(sm));
      const c = k + smooth((sm - k - 0.18) / 0.64);
      cur.current = c;
      // the front piece sways a little as the rack moves
      swingV += (-swing * 0.02 - vel * 6) - swingV * 0.08;
      swing = clamp(swing + swingV, -6, 6);
      const it = easeIO(intro.t);
      const ease = 1 - Math.pow(1 - 0.14, f);
      let part = 0;
      items.current.forEach((el, i) => {
        if (!el) return;
        hv[i] += ((i === hov ? 1 : 0) - hv[i]) * ease;
        // during the intro the rack slides in from the far end
        const d = i - c + (1 - it) * (N + 2);
        let u: number, rot: number, op = 1, x = 0, z = 0, y = 0;
        if (d >= 1) { u = GAP + (d - 1) + part * 0.6; rot = SIDE * (1 - 0.18 * hv[i]); }
        else if (d >= 0) { const e = easeIO(d); u = GAP * e; rot = SIDE * e; }
        else {
          // taken off: it swings round to face you and slides off to the left
          const a = clamp(-d, 0, 1.4);
          u = 0; rot = lerp(0, 38, smooth(a));
          x = -g.gw * 1.25 * easeIO(a); z = 260 * a; y = 20 * a;
          op = clamp(1 - a * 1.1);
        }
        const q = at(u);
        // the far end fades into the room
        if (d > N - 2) op *= clamp(N - d);
        if (d >= 0.5) part += hv[i]; // everything behind a hovered piece moves back
        const sw = (Math.abs(d) < 0.5 ? swing * (1 - Math.abs(d) * 2) : 0) + (d >= 0.5 ? -16 * hv[i] : 0); // hovered: tilts out on its hook
        el.style.transform = `translate3d(${q.x + x}px, ${q.y + y}px, ${q.z + z}px) rotateY(${rot}deg) rotateZ(${sw}deg)`;
        el.style.opacity = String(op);
        el.style.visibility = op <= 0.01 ? "hidden" : "visible";
        el.tabIndex = Math.round(c) === i ? 0 : -1;
      });
      const n = Math.round(c);
      if (n !== shown) {
        shown = n; setActive(n);
        count.current!.textContent = String(n + 1).padStart(2, "0");
      }
      tick.current!.style.transform = `translateY(${(c / (N - 1)) * 100}%)`;
    };
    raf = requestAnimationFrame(loop);

    // the hover tag follows the cursor: name and price, or "View" on the front piece
    const stage = stageRef.current!, tag = tagRef.current!;
    const onMove = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>(".rk-item");
      const i = btn ? Number(btn.dataset.i) : -1;
      if (i !== hov) {
        if (i >= 0 && Math.abs(cur.current - i) < 0.3) swingV += 1.1; // a nudge on the hanger
        hov = i;
        if (i >= 0) {
          const p = PIECES[i], front = Math.abs(cur.current - i) < 0.3;
          tag.innerHTML = "";
          tag.append(p.name + " ");
          const extra = document.createElement(front ? "b" : "span");
          extra.textContent = front ? "View ↗" : money(p.price);
          tag.append(extra);
        }
        tag.classList.toggle("on", i >= 0);
      }
      const r = stage.getBoundingClientRect();
      tag.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 18}px)`;
    };
    const onLeave = () => { hov = -1; tag.classList.remove("on"); };
    const hoverable = !reduce && matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (hoverable) { stage.addEventListener("pointermove", onMove); stage.addEventListener("pointerleave", onLeave); }

    const introTw = reduce ? null : gsap.to(intro, { t: 1, duration: 2.2, ease: "power3.out", delay: 0.2 });

    apiRef.current = {
      measure: (i) => {
        const el = items.current[i];
        if (!el || Math.abs(cur.current - i) > 0.05) return null;
        const s = el.style.transform;
        el.style.transform = s.replace(/rotateZ\([^)]*\)/, "rotateZ(0deg)");
        const r = el.getBoundingClientRect();
        el.style.transform = s;
        return { rect: r, angle: 0 };
      },
      focus: (i) => { scrollTo({ top: top + (i / (N - 1)) * span(), behavior: "instant" as ScrollBehavior }); },
    };

    return () => {
      cancelAnimationFrame(raf); introTw?.kill(); removeEventListener("resize", onResize);
      stage.removeEventListener("pointermove", onMove); stage.removeEventListener("pointerleave", onLeave);
    };
  }, [apiRef]);

  // the details on the right change with a short rise
  useEffect(() => {
    const el = info.current;
    if (!el) return;
    gsap.fromTo(el.querySelectorAll("[data-rise]"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", stagger: 0.035, overwrite: true });
  }, [active]);

  const go = (d: number) => {
    const n = clamp(Math.round(cur.current) + d, 0, N - 1);
    const s = section.current!;
    const top = s.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (n / (N - 1)) * (s.offsetHeight - innerHeight), behavior: "smooth" });
  };

  const tap = (i: number) => {
    if (Math.abs(cur.current - i) < 0.3) onOpen(i);
    else go(i - Math.round(cur.current));
  };

  const p = PIECES[active];
  const style = geo
    ? ({ "--gh": `${geo.gh}px`, "--gw": `${geo.gw}px`, height: `${100 + (N - 1) * 55}svh` } as React.CSSProperties)
    : { height: `${100 + (N - 1) * 55}svh` };

  // the rail: from just in front of the first hook to beyond the last, along the step direction
  const railBar = geo && (() => {
    const s = geo.step;
    const len = Math.hypot(s.x, s.y, s.z);
    const yaw = (Math.atan2(-s.z, s.x) * 180) / Math.PI;
    const pitch = (Math.atan2(s.y, Math.hypot(s.x, s.z)) * 180) / Math.PI;
    const from = -1.2, to = GAP + N - 0.6;
    return { width: len * (to - from), transform: `translate3d(${s.x * from}px, ${s.y * from}px, ${s.z * from}px) rotateY(${yaw}deg) rotateZ(${pitch}deg)` };
  })();

  return (
    <section ref={section} id="rail" className="rk" style={style} aria-label="The rack">
      <div ref={stageRef} className="rk-stage" style={geo ? { perspective: `${geo.persp}px`, perspectiveOrigin: `${geo.ax}px ${geo.ay + geo.gh * 0.3}px` } : undefined}>
        <div className="rk-world" style={geo ? { left: geo.ax, top: geo.ay } : undefined}>
          {railBar && <div ref={bar} className="rk-rail" style={railBar} aria-hidden />}
          {RAIL.map((pc, i) => (
            <button
              key={pc.id}
              ref={(el) => { items.current[i] = el; }}
              type="button"
              data-i={i}
              className={`rk-item${hidden === i ? " is-gone" : ""}`}
              onClick={() => tap(i)}
              aria-label={`${pc.name} in ${pc.colour}, ${money(pc.price)}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(`${pc.id}-front.webp`)} alt="" draggable={false} />
            </button>
          ))}
        </div>

        <div ref={tagRef} className="rk-tag" aria-hidden />

        <div className="rk-side" aria-hidden>
          <span>01</span>
          <i><span ref={tick} /></i>
          <span>{String(N).padStart(2, "0")}</span>
        </div>

        <div ref={info} className="rk-info">
          <p data-rise className="rk-n">{String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</p>
          <h1 data-rise className="rk-name">{p.name} <em>in {p.colour}</em></h1>
          <p data-rise className="rk-blurb">{p.blurb}</p>
          <dl data-rise className="rk-specs">
            <div><dt>Material</dt><dd>{p.fabric}</dd></div>
            <div><dt>Fit</dt><dd>{p.fit}</dd></div>
            <div><dt>Size</dt><dd>{p.sizes.filter((s) => !p.soldOut?.includes(s)).join(" / ")}</dd></div>
          </dl>
          <div data-rise className="rk-buy">
            <span>{money(p.price)}</span>
            <button type="button" onClick={() => onOpen(active)}>View details <i aria-hidden>↗</i></button>
          </div>
        </div>

        <div className="rk-nav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous piece">←</button>
          <span><span ref={count}>01</span> / {String(N).padStart(2, "0")}</span>
          <button type="button" onClick={() => go(1)} aria-label="Next piece">→</button>
        </div>

        <div className="rk-foot">
          <span>{BRAND.season}</span>
          <span>{HERO.title.join(" ")}</span>
          <span className="rk-hint">Scroll · select · explore</span>
        </div>
      </div>
    </section>
  );
}
