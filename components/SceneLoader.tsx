"use client";

import dynamic from "next/dynamic";

// Three.js — самая тяжёлая часть сайта, поэтому она грузится отдельным файлом уже после текста
// и не попадает в серверный рендер.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function SceneLoader() {
  return <Scene />;
}
