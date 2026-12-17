"use client";

import { useEffect } from "react";
import { clamp, motion, reducedMotion } from "@/lib/motion";

// Все анимации страницы, кроме 3D: появление, курсор, магнитные кнопки и один цикл requestAnimationFrame
// для эффектов прокрутки. Работает напрямую с DOM, без ре-рендеров React.
export default function Motion() {
  useEffect(() => {
    const RM = reducedMotion();
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T & HTMLElement>(s)!;
    const $$ = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(t: EventTarget, k: K | string, f: (e: any) => void, o?: AddEventListenerOptions) => {
      t.addEventListener(k, f, o);
      off.push(() => t.removeEventListener(k, f));
    };

    // появление при прокрутке
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("on"), io.unobserve(e.target))),
      { threshold: 0.2 },
    );
    $$("[data-r],[data-split]").forEach((el) => (RM ? el.classList.add("on") : io.observe(el)));

    const words = $$("#lit > span > span");
    if (RM) {
      words.forEach((w) => w.classList.add("on"));
      return () => io.disconnect();
    }

    // курсор и магнитные кнопки
    const cur = $("#cur");
    let cx = -100, cy = -100, kx = cx, ky = cy;
    on(window, "pointermove", (e: PointerEvent) => {
      cx = e.clientX;
      cy = e.clientY;
      if (!cur.classList.contains("big")) cur.style.opacity = "1";
    }, { passive: true });
    $$("a,.card,#bye").forEach((el) => {
      on(el, "pointerenter", () => { cur.classList.add("big"); cur.style.opacity = ""; });
      on(el, "pointerleave", () => cur.classList.remove("big"));
    });
    $$(".mag").forEach((b) => {
      on(b, "pointermove", (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.35}px,${(e.clientY - r.top - r.height / 2) * 0.45}px)`;
      });
      on(b, "pointerleave", () => (b.style.transform = ""));
    });

    // эффекты прокрутки
    const prog = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - innerHeight));
    };
    const about = $("#about"), ch = $("#ch"), trk = $("#trk"), x2 = $("#x2"), x2n = $("#x2n"), bar = $("#bar"), sk = $("[data-skew]");
    const mts = $$(".mt"), cards = $$(".sc");
    const doc = document.documentElement;
    let last = scrollY, mo = 0, raf = 0;

    const tick = () => {
      const y = scrollY;
      motion.vel += (y - last - motion.vel) * 0.15;
      last = y;
      const vh = innerHeight;
      bar.style.transform = `scaleX(${y / Math.max(1, doc.scrollHeight - vh)})`;
      kx += (cx - kx) * 0.2;
      ky += (cy - ky) * 0.2;
      cur.style.transform = `translate(${kx}px,${ky}px)`;

      mo += 1 + Math.abs(motion.vel) * 0.6;
      mts.forEach((m) => {
        const w = m.scrollWidth / 2 || 1, o = (mo + y * 0.4) % w;
        m.style.transform = `translateX(${+m.dataset.dir! < 0 ? -o : o - w}px)`;
      });
      sk.style.transform = `skewY(${clamp(motion.vel * 0.25, -8, 8)}deg)`;

      const n = Math.floor(prog(about) * 1.25 * words.length);
      words.forEach((s, i) => s.classList.toggle("on", i < n));

      trk.style.transform = `translateX(${-prog(ch) * Math.max(0, trk.scrollWidth - innerWidth)}px)`;
      const px = prog(x2);
      x2n.style.transform = `scale(${0.35 + px * 1.1}) rotate(${(1 - px) * -18}deg)`;

      cards.forEach((c, i) => {
        const nx = cards[i + 1];
        if (!nx) return;
        const p = clamp((vh - nx.getBoundingClientRect().top) / vh);
        c.style.transform = `scale(${1 - p * 0.07})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      off.forEach((f) => f());
    };
  }, []);

  return null;
}
