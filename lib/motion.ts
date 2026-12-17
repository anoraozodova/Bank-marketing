// Общее состояние между анимациями страницы и 3D-сценой (без лишних ре-рендеров React).
export const motion = {
  vel: 0, // скорость прокрутки, сглаженная
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
