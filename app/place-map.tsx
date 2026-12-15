import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Map as LeafletMap } from "leaflet";
import type { Place } from "./places";

declare global {
  interface Window {
    L?: typeof import("leaflet");
    Swiper?: new (node: HTMLElement, options: object) => {destroy(): void};
  }
}

export function MapCards({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const script = document.getElementById("swiper");
    let slider: {destroy(): void} | undefined;
    function start() {
      if (window.Swiper && ref.current) {
        slider = new window.Swiper(ref.current, {
          slidesPerView: "auto", spaceBetween: 12, freeMode: true,
          observer: true, watchOverflow: true,
        });
      }
    }
    if (window.Swiper) start();
    else script?.addEventListener("load", start);
    return () => {
      script?.removeEventListener("load", start);
      slider?.destroy();
    };
  }, []);
  return <div className="swiper rail" ref={ref}><div className="swiper-wrapper">{children}</div></div>;
}

export function PlaceMap({ places, selected, open, compact = false }: {
  places: Place[]; selected?: Place; open?: (p: Place) => void; compact?: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const script = document.getElementById("leaflet");
    const element = container.current!;
    const observer = new ResizeObserver(() => map.current?.invalidateSize());
    function fail() { setFailed(true); }
    function setup() {
      const L = window.L;
      if (!L) return fail();
      const instance = L.map(element, {scrollWheelZoom: !compact, attributionControl: true});
      map.current = instance;
      instance.attributionControl.setPrefix(false);
      const points: [number, number][] = places.map(p => [p.lat, p.lng]);
      instance.fitBounds(points, {padding: [32, 32], maxZoom: compact ? 14 : 16});
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      });
      let loaded = false;
      tiles.on("tileload", () => { loaded = true; setFailed(false); });
      tiles.on("load", () => { if (!loaded) fail(); });
      tiles.addTo(instance);
      for (const place of places) {
        const active = place.id === selected?.id;
        const marker = L.marker([place.lat, place.lng], {
          title: place.name, alt: place.name, zIndexOffset: active ? 1000 : 0,
          icon: L.divIcon({
            className: "pin" + (active ? " selected" : ""), iconSize: [30, 30],
            iconAnchor: [15, 30], html: "<span></span>",
          }),
        }).addTo(instance);
        marker.getElement()?.setAttribute("aria-label", place.name);
        const tooltip = document.createElement("span");
        tooltip.textContent = place.name;
        marker.bindTooltip(tooltip, {direction: "top", offset: [0, -28]});
        if (open) marker.on("click", () => open(place));
      }
      if (selected) {
        const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
        instance.flyTo([selected.lat, selected.lng], 16, {animate, duration: 1.2});
      }
      observer.observe(element);
    }
    if (window.L) setup();
    else {
      script?.addEventListener("load", setup);
      script?.addEventListener("error", fail);
    }
    const timer = setTimeout(() => { if (!map.current) fail(); }, 8000);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      script?.removeEventListener("load", setup);
      script?.removeEventListener("error", fail);
      map.current?.remove();
      map.current = null;
    };
  }, [places, selected, open, compact]);
  return (
    <div className={compact ? "map compact" : "map"}>
      <div className="map-canvas" ref={container} aria-label={compact ? "周邊地圖" : "地點地圖"} />
      {failed && <span className="map-message">暫時無法載入地圖，請稍後再試</span>}
    </div>
  );
}
