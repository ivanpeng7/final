import { useRef, useState } from "react";
import {
  Check, ChevronDown, PawPrint, SlidersHorizontal, TreePine, Utensils,
  Wine, Sandwich, Cat, Soup, Coffee, Croissant, IceCreamBowl, type LucideIcon,
} from "lucide-react";
import { initialFilters, parkExclusions, rules, type Filters } from "./places";

const categories = [
  ["all", "全選", PawPrint], ["food", "餐廳／咖啡", Utensils], ["park", "公園綠地", TreePine],
] as const;

const quickChoices: Record<string, LucideIcon> = {
  "餐酒館": Wine, "美式漢堡": Sandwich, "日式定食": Soup, "貓咪早午餐": Cat,
  "韓系咖啡": Coffee, "早午餐咖啡": Croissant, "傳統冰品甜點": IceCreamBowl,
};

export function FilterPanel({ filters, change, total, cuisines }: {
  filters: Filters; change: (filters: Filters) => void; total: number; cuisines: string[];
}) {
  const [expanded, setExpanded] = useState(false);
  const [more, setMore] = useState(false);
  const start = useRef(0);
  const dragged = useRef(false);
  const park = filters.category === "park";
  const applied = filters.tags.length + Number(filters.category !== "all") +
    Number(!!filters.cuisine) + Number(!!filters.search.trim()) + Number(filters.favoritesOnly);
  const choices = more ? cuisines : Object.keys(quickChoices).filter(name => cuisines.includes(name));
  function categoryChange(category: Filters["category"]) {
    if (category === "park") {
      setMore(false);
      change({ ...filters, category, cuisine: "", tags: filters.tags.filter(t => !parkExclusions.has(t)) });
    } else change({ ...filters, category });
  }
  return (
    <>
      {expanded && <button aria-label="收合篩選" className="sheet-shade" onClick={() => setExpanded(false)} />}
      <aside className={"filters" + (expanded ? " expanded" : "")} aria-label="篩選條件">
        <button className="handle" aria-expanded={expanded}
          onPointerDown={e => {
            start.current = e.clientY;
            dragged.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={e => {
            const delta = start.current - e.clientY;
            if (Math.abs(delta) > 20) {
              dragged.current = true;
              setExpanded(delta > 0);
            }
          }}
          onClick={e => { if (!dragged.current || !e.detail) setExpanded(!expanded); }}>
          <SlidersHorizontal />篩選條件（{applied}）<span>{total} 個地點 <ChevronDown /></span>
        </button>
        <div className="filter-body">
          <div className="filter-title">
            <h2><SlidersHorizontal />篩選條件</h2>
            <button onClick={() => change(initialFilters)}>重設</button>
          </div>
          <section>
            <h3>地點類型</h3>
            <div className="categories">
              {categories.map(([key, label, Icon]) =>
                <button key={key} aria-pressed={filters.category === key} onClick={() => categoryChange(key)}>
                  <Icon />{label}{filters.category === key && <i><Check /></i>}
                </button>)}
            </div>
          </section>
          <section>
            <h3>餐廳分類</h3>
            <div className="cuisines">
              {choices.map(cuisine => {
                const Icon = quickChoices[cuisine] ?? Utensils;
                return <button key={cuisine} disabled={park} aria-pressed={filters.cuisine === cuisine}
                  onClick={() => change({...filters, cuisine: filters.cuisine === cuisine ? "" : cuisine})}>
                  <Icon />{cuisine}
                </button>;
              })}
              <button className="more" disabled={park} aria-expanded={more} onClick={() => setMore(!more)}>
                {more ? "收合分類" : "展開更多"}<ChevronDown />
              </button>
            </div>
            {!more && filters.cuisine && !quickChoices[filters.cuisine] &&
              <button className="remove-chip" onClick={() => change({...filters, cuisine: ""})}>{filters.cuisine} ×</button>}
          </section>
          <section>
            <h3>寵物友善條件</h3>
            <div className="checks">
              {rules.map(([key, label, , Icon]) => (
                <label key={key}>
                  <input type="checkbox" checked={filters.tags.includes(key)} disabled={park && parkExclusions.has(key)}
                    onChange={event => change({...filters, tags: event.target.checked
                      ? [...filters.tags, key] : filters.tags.filter(t => t !== key)})} />
                  <Icon />{label}
                </label>
              ))}
            </div>
          </section>
        </div>
        <div className="sheet-actions">
          <button onClick={() => change(initialFilters)}>重設</button>
          <button className="primary" onClick={() => setExpanded(false)}>查看 {total} 個地點</button>
        </div>
      </aside>
    </>
  );
}
