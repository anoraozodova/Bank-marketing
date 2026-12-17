"use client";

import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping, BackSide, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute,
  Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene as TScene, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { motion, reducedMotion } from "@/lib/motion";

// Положение сцены для каждого раздела: x, y, z, масштаб, разлёт монет, вторая капля, поворот.
type Stage = [number, number, number, number, number, number, number];
const STAGES: Record<string, Stage> = {
  hero: [2.5, -0.2, 0, 1, 1, 0, 0],
  about: [0, 0, -4, 1.7, 0.7, 0, 0.5],
  ch: [0, -2.4, -1, 0.85, 2.3, 0, 1],
  x2: [0, 0, -2, 1, 1.4, 1, 0.3],
  drift: [-2.7, 0.3, 0, 0.9, 1.5, 0, 1.5],
  deck: [2.8, 0, -1, 0.85, 1.1, 0, 2],
  end: [0, 0, -1, 1.25, 3, 0, 3],
};
// На телефоне сцена уходит за текст, а не в сторону.
const MOBILE: Record<string, number[]> = {
  hero: [0, -1.6, -2, 0.75],
  about: [0, 0, -5, 1.3],
  drift: [0, -2.2, -3, 0.8],
  deck: [0, 2.2, -3, 0.75],
};

export default function Scene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const RM = reducedMotion();
    const small = innerWidth < 700;

    let R: WebGLRenderer;
    try {
      R = new WebGLRenderer({ canvas: cv, antialias: !small, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // нет WebGL — страница работает и без 3D
    }
    R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
    R.toneMapping = ACESFilmicToneMapping;

    const S = new TScene();
    const C = new PerspectiveCamera(40, 1, 0.1, 100);
    C.position.set(0, 0, 9);

    // студийное окружение для глянцевых отражений: розово-белый градиент и три софтбокса
    const E = new TScene();
    const eg = new SphereGeometry(20, 32, 16), cols: number[] = [], c = new Color();
    for (let i = 0; i < eg.attributes.position.count; i++) {
      const y = eg.attributes.position.getY(i) / 20;
      c.set(y > 0.2 ? "#ffffff" : y > -0.3 ? "#ff9ab3" : "#8a0020");
      cols.push(c.r, c.g, c.b);
    }
    eg.setAttribute("color", new Float32BufferAttribute(cols, 3));
    E.add(new Mesh(eg, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
    for (const [x, y, z] of [[6, 4, 4], [-7, 2, -3], [0, -5, 6]]) {
      const b = new Mesh(new PlaneGeometry(6, 3), new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide }));
      b.position.set(x, y, z);
      b.lookAt(0, 0, 0);
      E.add(b);
    }
    const pm = new PMREMGenerator(R);
    const env = pm.fromScene(E, 0.04).texture;
    S.environment = env;
    pm.dispose();

    S.add(new HemisphereLight(0xffffff, 0xff3355, 0.6));
    const dl = new DirectionalLight(0xffffff, 1.2);
    dl.position.set(3, 5, 4);
    S.add(dl);

    const G = new Group();
    S.add(G);

    // жидкая капля: на телефоне меньше вершин
    const bg = new SphereGeometry(1.35, small ? 64 : 96, small ? 40 : 64);
    const bp = bg.attributes.position, b0 = (bp.array as Float32Array).slice();
    const bm = new MeshPhysicalMaterial({ color: 0xff2d5f, metalness: 0.25, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 });
    const blob = new Mesh(bg, bm);
    const twin = new Mesh(bg, new MeshPhysicalMaterial({ color: 0xffa3bb, metalness: 0.4, roughness: 0.06, clearcoat: 1 }));
    twin.scale.setScalar(0);
    G.add(blob, twin);

    const chrome = new MeshPhysicalMaterial({ color: 0xffc7d6, metalness: 1, roughness: 0.08 });
    const ring = new Mesh(new TorusGeometry(2.1, 0.09, 32, 160), chrome);
    const ring2 = new Mesh(new TorusGeometry(2.6, 0.05, 24, 160), chrome);
    G.add(ring, ring2);

    const cg = new CylinderGeometry(0.38, 0.38, 0.08, 48);
    const cm = [
      new MeshPhysicalMaterial({ color: 0xd0102e, metalness: 0.85, roughness: 0.22, clearcoat: 1 }),
      new MeshPhysicalMaterial({ color: 0xffb3c6, metalness: 0.9, roughness: 0.15, clearcoat: 1 }),
    ];
    const coins = Array.from({ length: small ? 14 : 22 }, (_, i, ) => {
      const n = small ? 14 : 22;
      const k = new Mesh(cg, cm[i % 2]);
      k.userData = { a: (i / n) * Math.PI * 2, r: 2.4 + (i % 3) * 0.55, y: Math.sin(i * 1.7) * 1.3, s: 0.4 + (i % 5) * 0.12, kick: 0, sp: 0 };
      k.rotation.set(i, i * 2, 0);
      G.add(k);
      return k;
    });

    const secs = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
    const cu = [...STAGES.hero];
    let W = 0, H = 0;
    const size = () => {
      W = innerWidth;
      H = innerHeight;
      R.setSize(W, H, false);
      C.aspect = W / H;
      C.updateProjectionMatrix();
    };
    size();

    let mx = 0, my = 0, tx = 0, ty = 0, bump = 0, pop = 0, raf = 0;
    const onMove = (e: PointerEvent) => { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; };
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a")) return;
      coins.forEach((k) => { k.userData.kick = 2 + Math.random() * 2; k.userData.sp = 0.3 + Math.random() * 0.4; });
    };
    addEventListener("resize", size);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown);

    const lp = new Vector3();
    const frame = (now: number) => {
      const t = now / 1000;
      let st = "hero";
      for (const s of secs) {
        const r = s.getBoundingClientRect();
        if (r.top < H * 0.55 && r.bottom > H * 0.45) st = s.dataset.stage!;
      }
      const tg = [...STAGES[st]];
      if (W < 700) (MOBILE[st] ?? [0]).forEach((v, i) => (tg[i] = v));
      for (let i = 0; i < 7; i++) cu[i] += (tg[i] - cu[i]) * 0.05;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      const sc = scrollY / Math.max(1, document.documentElement.scrollHeight - H);

      G.position.set(cu[0] + mx * 0.6, cu[1] - my * 0.4, cu[2]);
      G.rotation.y = cu[6] * Math.PI + t * 0.12 + mx * 0.9;
      G.rotation.x = my * 0.6 + Math.sin(t * 0.4) * 0.1;
      G.scale.setScalar(cu[3] * (1 + Math.sin(t * 1.5) * 0.02));
      pop += (Math.abs(motion.vel) * 0.004 - pop) * 0.1;

      // капля тянется в сторону курсора и рябит при быстрой прокрутке
      lp.set(mx * 2 * (W / H) * 3.5, -my * 2 * 3.5, 1.5);
      blob.worldToLocal(lp).normalize();
      bump += ((Math.abs(tx - mx) + Math.abs(ty - my)) * 6 + 0.25 - bump) * 0.1;
      for (let i = 0; i < bp.count; i++) {
        const x = b0[i * 3], y = b0[i * 3 + 1], z = b0[i * 3 + 2];
        const dot = Math.max(0, (x * lp.x + y * lp.y + z * lp.z) / 1.35);
        const d = 1 + 0.13 * Math.sin(x * 2.2 + t * 1.3) * Math.sin(y * 2.6 + t * 1.1) + 0.07 * Math.sin(z * 3.1 + t * 1.7) + dot ** 6 * bump * 0.35 + pop * Math.sin(y * 6 + t * 4);
        bp.setXYZ(i, x * d, y * d, z * d);
      }
      bp.needsUpdate = true;
      bg.computeVertexNormals();

      const tw = cu[5];
      twin.scale.setScalar(tw * 0.8);
      blob.position.x = -tw * 1.6;
      twin.position.x = tw * 1.6;
      twin.rotation.y = -t;
      bm.color.setHSL((0.96 + Math.sin(t * 0.3) * 0.02 + cu[6] * 0.01) % 1, 0.95, 0.55);
      ring.rotation.set(1.2 + Math.sin(t * 0.5) * 0.3, t * 0.2, t * 0.3);
      ring2.rotation.set(-0.6 + Math.cos(t * 0.4) * 0.3, t * 0.35, -t * 0.2);
      ring2.scale.setScalar(1 + cu[4] * 0.15);
      for (const k of coins) {
        const u = k.userData;
        u.kick *= 0.94;
        u.sp *= 0.96;
        const a = u.a + t * (u.s * 0.4 + u.sp) + sc * 4, r = u.r * cu[4] * 0.75 + u.kick;
        k.position.set(Math.cos(a) * r, u.y * (0.6 + cu[4] * 0.4) + Math.sin(t * u.s + u.a) * 0.35, Math.sin(a) * r);
        k.rotation.x += 0.012 * u.s * 3 + u.sp * 0.2;
        k.rotation.z += 0.008 + u.sp * 0.1;
      }
      R.render(S, C);
      if (!RM && !document.hidden) raf = requestAnimationFrame(frame);
    };

    // пауза, когда вкладка скрыта: не тратим батарею
    const onVis = () => { if (!document.hidden && !RM) raf = requestAnimationFrame(frame); };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame((t) => { frame(t); cv.classList.add("ready"); });

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVis);
      S.traverse((o) => {
        if (o instanceof Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); }
      });
      env.dispose();
      R.dispose();
    };
  }, []);

  return <canvas id="gl" ref={ref} aria-hidden="true" />;
}
