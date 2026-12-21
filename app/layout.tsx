import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "毛孩不踩雷 Paw Go !｜大安區寵物友善地圖",
  description: "查詢台北市大安區的寵物友善餐廳、咖啡店與公園，找出適合毛孩的去處。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant-TW">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />
        <script async src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js" />
        <script async src="https://cdn.jsdelivr.net/npm/countup.js@2.8.0/dist/countUp.umd.js" />
        <script async id="leaflet" src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js" />
        <script async id="swiper" src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js" />
        <script async type="module" src="https://unpkg.com/@dotlottie/player-component@2.7.12/dist/dotlottie-player.mjs" />
      </head>
      <body>{children}</body>
    </html>
  );
}
