import {
  Armchair, CalendarCheck, Cat, Clock3, Dog, Droplets, House, Moon,
  PawPrint, ShoppingBag, Soup, Wifi, type LucideIcon,
} from "lucide-react";
import type data from "@/stores-v3.json";

export type Place = (typeof data)[number];
export type Review = Place["reviews"][number];
export const reportOptions = ["電話或地址", "營業時間", "用餐限時", "寵物友善條款", "已歇業或搬遷"];
export type Tag = Exclude<keyof Place["tags"], "pet_type">;
export const rules: [Tag, string, string, LucideIcon][] = [
  ["is_ground_friendly", "可落地", "不可落地", PawPrint],
  ["large_dog_friendly", "大型犬友善", "不接待大型犬", Dog],
  ["has_pet_menu", "提供寵物餐", "無寵物餐", Soup],
  ["free_water_bowl", "提供水碗", "無水碗", Droplets],
  ["indoor_allowed", "開放室內區", "室內不開放", House],
  ["seat_allowed", "可上椅子", "不可上椅子", Armchair],
  ["need_stroller_or_bag", "需推車或提袋", "免推車提袋", ShoppingBag],
  ["has_resident_pet", "有店狗或店貓", "無店狗店貓", Cat],
  ["accept_reservation", "接受預約", "不接受預約", CalendarCheck],
  ["late_night", "深夜開放", "深夜不開放", Moon],
  ["time_limit", "有時間限制", "不限時", Clock3],
  ["has_wifi_power", "Wi-Fi／插座", "無 Wi-Fi／插座", Wifi],
];
export const parkExclusions = new Set<Tag>([
  "indoor_allowed", "has_pet_menu", "seat_allowed", "time_limit", "has_wifi_power",
]);

export type Filters = {
  category: "all" | "food" | "park";
  cuisine: string;
  tags: Tag[];
  search: string;
  favoritesOnly: boolean;
};
export const initialFilters: Filters = {
  category: "all", cuisine: "", tags: [], search: "", favoritesOnly: false,
};

function normalize(text: string) {
  return text.toLowerCase().replaceAll("臺", "台").replace(/\s+/g, "");
}

export function filterPlaces(places: Place[], filters: Filters, favorites: number[]) {
  const query = normalize(filters.search);
  return places.filter(p => {
    if (filters.favoritesOnly && !favorites.includes(p.id)) return false;
    if (filters.category === "park" && p.category !== "park") return false;
    if (filters.category === "food" && p.category === "park") return false;
    if (filters.cuisine && p.cuisine_type !== filters.cuisine) return false;
    if (!filters.tags.every(tag => p.tags[tag])) return false;
    return !query || [p.name, p.address, p.district, p.cuisine_type, p.phone, p.tags.pet_type]
      .some(value => value && normalize(value).includes(query));
  });
}

const pictures: Record<number, string> = {
  1: "bistro", 2: "burger", 3: "cat", 4: "bar", 5: "gohan", 6: "modern",
  7: "coffee", 8: "garden", 9: "bar", 10: "terrace", 11: "dessert", 12: "modern",
  13: "bistro", 14: "terrace", 15: "garden", 16: "dog-park", 17: "modern",
  18: "bistro", 19: "terrace", 20: "garden", 21: "burger", 22: "coffee",
  23: "bar", 24: "cat", 25: "bistro", 26: "garden", 27: "coffee", 28: "cat",
  29: "terrace", 30: "forest",
};

export function illustration(place: Place) {
  const fallback = place.category === "park" ? "forest" : place.category === "restaurant" ? "bistro" : "coffee";
  return "/places/" + (pictures[place.id] ?? fallback) + ".webp";
}

export function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
