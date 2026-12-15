import stores from "@/stores-v3.json";
import { filterPlaces, initialFilters, rules, type Tag } from "@/app/places";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const category = params.get("category") ?? "all";
  const tags = params.getAll("tag");
  if (!tags.every((tag): tag is Tag => rules.some(([key]) => key === tag))) {
    return Response.json({ error: "無此寵物友善條件。" }, { status: 400 });
  }
  if (!["all", "food", "restaurant", "cafe", "dessert", "park"].includes(category)) {
    return Response.json({ error: "無此地點類型。" }, { status: 400 });
  }
  const matches = filterPlaces(stores, {
    ...initialFilters,
    category: category === "food" || category === "park" ? category : "all",
    search: params.get("q") ?? "",
    cuisine: params.get("cuisine") ?? "",
    tags,
  }, []);
  return Response.json(category === "food" || category === "all"
    ? matches : matches.filter(place => place.category === category));
}
