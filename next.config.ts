import type { NextConfig } from "next";

// Для GitHub Pages сайт живёт по адресу /bank-marketing, локально — в корне.
const base = process.env.PAGES_BASE_PATH ?? "";

const config: NextConfig = {
  output: "export",
  basePath: base,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
