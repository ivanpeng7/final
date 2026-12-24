"use client";

import {
  useCallback, useEffect, useMemo, useRef, useState,
} from "react";
import { ChevronDown, CircleHelp, Dog, Heart, List, Map as MapIcon, PawPrint, Search, X } from "lucide-react";
import { Details } from "./detail";
import { FilterPanel } from "./filters";
import { MapCards, PlaceMap } from "./place-map";
import { filterPlaces, initialFilters, readLocal, saveLocal, type Filters, type Place } from "./places";
import { celebrate, Count, EmptyAnimation, FavoritesGuide, Onboarding, PlaceCard } from "./widgets";
import { loadProfile, PetMenu, profileKey } from "./pet-profile";

const favoriteKey = "pet_map_favorites";

function fromLocation(places: Place[]) {
  const id = Number(new URL(window.location.href).searchParams.get("place"));
  return places.find(place => place.id === id);
}

export default function Home() {
  const [places, setPlaces] = useState<Place[]>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/stores", { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error();
        if (!controller.signal.aborted) setPlaces(data);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);

  if (places) return <Directory places={places} />;
  return (
    <div className="empty" role="status">
      <h2>{error ? "無法載入地點" : "正在載入地點…"}</h2>
      {error && <button className="primary" onClick={() => {
        setError(false);
        setAttempt(attempt + 1);
      }}>重新載入</button>}
    </div>
  );
}

function Directory({ places }: { places: Place[] }) {
  const cuisines = useMemo(() => [...new Set(places.filter(p => p.category !== "park").map(p => p.cuisine_type))], [places]);
  const [filters, setFilters] = useState(initialFilters);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [profile, setProfile] = useState(loadProfile);
  const [profileError, setProfileError] = useState(false);
  const filled = Object.keys(profile).length > 0;
  const [selected, setSelected] = useState<Place>();
  const [guide, setGuide] = useState(false);
  const [mapView, setMapView] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const main = useRef<HTMLElement>(null);
  const matches = useMemo(() => filterPlaces(places, filters, favorites), [places, filters, favorites]);
  useEffect(() => {
    if (mapView || !matchMedia("(min-width: 1024px)").matches) return;
    if (selected) main.current?.querySelector(".active")?.scrollIntoView({block: "nearest"});
  }, [selected, mapView]);
  useEffect(() => {
    function restore(event?: StorageEvent) {
      if (event && (!event.key || event.key === profileKey)) setProfile(loadProfile());
      if (event?.key && event.key !== favoriteKey && event.key !== "favorites") return;
      const legacy = readLocal<number[]>("favorites", places.filter(p => p.is_favorite).map(p => p.id));
      const ids = readLocal<number[]>(favoriteKey, legacy);
      setFavorites(places.filter(p => Array.isArray(ids) && ids.includes(p.id)).map(p => p.id));
    }
    function navigate() { setSelected(fromLocation(places)); }
    const frame = requestAnimationFrame(() => {
      restore();
      navigate();
      setGuide(!fromLocation(places) && !readLocal("pet-map:guided", false));
    });
    window.addEventListener("popstate", navigate);
    window.addEventListener("storage", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", navigate);
      window.removeEventListener("storage", restore);
    };
  }, [places]);

  const open = useCallback((place?: Place) => {
    const url = new URL(window.location.href);
    if (place) url.searchParams.set("place", String(place.id));
    else url.searchParams.delete("place");
    if (url.href !== window.location.href) {
      if (place && !fromLocation(places)) history.pushState(null, "", url);
      else history.replaceState(null, "", url);
    }
    setSelected(place);
  }, [places]);

  function change(next: Filters) {
    if (selected) open();
    setFilters(next);
    main.current?.scrollTo(0, 0);
  }
  function toggle(place: Place) {
    const remove = favorites.includes(place.id);
    const next = remove ? favorites.filter(id => id !== place.id) : [...favorites, place.id];
    setFavorites(next);
    setStorageError(!saveLocal(favoriteKey, next));
    if (!remove) celebrate();
    if (remove && filters.favoritesOnly && selected?.id === place.id) open();
  }

  const cards = matches.map((place, index) => {
    const card = <PlaceCard key={place.id} place={place} active={place === selected} eager={index < 3}
      favorite={favorites.includes(place.id)} toggle={() => toggle(place)} open={() => open(place)} />;
    return mapView ? <div className="swiper-slide" key={place.id}>{card}</div> : card;
  });

  return (
    <div className={"site" + (selected ? " with-detail" : "")}>
      <header>
        <button className="brand" onClick={() => { change(initialFilters); setMapView(false); }}>
          <PawPrint />毛孩不踩雷 <span>Paw Go !</span>
        </button>
        <label className="search">
          <Search />
          <input value={filters.search} aria-label="搜尋店名、地址或捷運站" placeholder="店名、地址或捷運站"
            onChange={event => change({...filters, search: event.target.value})} />
          {filters.search && <button aria-label="清除搜尋" onClick={() => change({...filters, search: ""})}><X /></button>}
        </label>
        <button className="pet-trigger" popoverTarget="pet-profile" data-filled={filled}>
          <Dog />我的毛孩<ChevronDown />
        </button>
        <nav>
          <button className="favorites" aria-label={`我的收藏（${favorites.length}）`} aria-pressed={filters.favoritesOnly}
            onClick={() => change({...filters, favoritesOnly: !filters.favoritesOnly})}>
            <Heart fill={filters.favoritesOnly ? "currentColor" : "none"} /><span>我的收藏</span><b>{favorites.length}</b>
          </button>
          <button aria-label="使用指南" onClick={() => setGuide(true)}><CircleHelp /><span>使用指南</span></button>
        </nav>
      </header>
      <PetMenu profile={profile} error={profileError} update={value => {
        setProfile(value);
        setProfileError(!saveLocal(profileKey, value));
      }} />
      <div className="workspace">
        <FilterPanel filters={filters} change={change} total={matches.length} cuisines={cuisines} />
        <main ref={main} className={mapView ? "map-view" : ""}>
          {filters.favoritesOnly ? (
            <FavoritesGuide example={places.find(place => place.id === 3)} />
          ) : (
            <div className="banner">
              <h1>大安區寵物友善地圖</h1>
              <p>帶著毛孩，一起探索台北的友善角落。</p>
            </div>
          )}
          <div className="toolbar">
            <h2 aria-live="polite">{filters.favoritesOnly ? "已收藏" : "找到"} <Count count={matches.length} /> 個地點</h2>
            <div className="modes">
              <button aria-pressed={!mapView} onClick={() => setMapView(false)}><List />清單</button>
              <button aria-pressed={mapView} onClick={() => setMapView(true)}><MapIcon />地圖</button>
            </div>
          </div>
          {storageError && <p role="status">此瀏覽器無法儲存收藏，重新整理後會重設。</p>}
          {!matches.length ? (
            <div className="empty">
              <EmptyAnimation />
              <h2>{filters.favoritesOnly && !favorites.length ? "還沒有收藏的地點" : "找不到符合條件的地點"}</h2>
              <p>{filters.favoritesOnly && !favorites.length ? "點選地點右上角的愛心，就能在這裡找到它。" : "試試其他關鍵字，或減少篩選條件。"}</p>
              <button className="primary" onClick={() => change(initialFilters)}>查看全部地點</button>
            </div>
          ) : mapView ? (
            <>
              <PlaceMap places={matches} selected={selected} open={open} />
              <MapCards key={matches.map(p => p.id).join(",")}>{cards}</MapCards>
            </>
          ) : <div className="cards">{cards}</div>}
        </main>
        {selected && <Details key={selected.id} place={selected} profile={profile} close={() => open()}
          favorite={favorites.includes(selected.id)} toggle={() => toggle(selected)} />}
      </div>
      {guide && <Onboarding close={() => { saveLocal("pet-map:guided", true); setGuide(false); }} />}
    </div>
  );
}
