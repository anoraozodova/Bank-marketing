import type { Metadata, Viewport } from "next";

// Шрифты лежат в самом проекте (Fontsource): без запросов к Google, только латиница и кириллица нужных начертаний.
import "@fontsource/unbounded/latin-700.css";
import "@fontsource/unbounded/cyrillic-700.css";
import "@fontsource/unbounded/latin-900.css";
import "@fontsource/unbounded/cyrillic-900.css";
import "@fontsource/yeseva-one/latin-400.css";
import "@fontsource/yeseva-one/cyrillic-400.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/cyrillic-400.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/cyrillic-600.css";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/manrope/cyrillic-800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bank Marketing — кому звонить, чтобы открыли вклад",
  description:
    "Портфолио-кейс по машинному обучению: модель подсказывает банку, каким клиентам звонить в первую очередь.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c4122f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        {/* Элементы прячутся для анимации появления, только если JS работает */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
