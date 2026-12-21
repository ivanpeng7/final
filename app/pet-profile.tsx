import { useEffect } from "react";
import { CircleAlert, CircleCheck, Dog, TriangleAlert, X } from "lucide-react";
import { readLocal, type Place } from "./places";
import { celebrate } from "./widgets";

const fields = [
  ["size", "體型", { small: "小型犬（未滿 10 公斤）", medium: "中型犬（10～20 公斤）", large: "大型犬（超過 20 公斤）" }],
  ["gear", "出門配備", { leash: "只有牽繩", carrier: "有推車或提籠" }],
  ["temperament", "個性與社交", { sensitive: "對貓敏感", social: "親貓親狗", nervous: "容易緊張吠叫" }],
  ["food", "用餐需求", { menu: "需要寵物餐", water: "需要水碗" }],
] as const;

export type PetProfile = {
  [Field in typeof fields[number] as Field[0]]?: keyof Field[2];
};
export const profileKey = "pet-map:profile";

export function loadProfile(): PetProfile {
  const saved = readLocal<PetProfile>(profileKey, {});
  return Object.fromEntries(fields.flatMap(([key, , options]) => {
    const value = saved[key];
    return value && Object.hasOwn(options, value) ? [[key, value]] : [];
  }));
}

export function PetMenu({ profile, update, error }: {
  profile: PetProfile; update: (value: PetProfile) => void; error: boolean;
}) {
  return (
    <section id="pet-profile" popover="auto" aria-label="我的毛孩" className="pet-menu">
      <div className="pet-title">
        <h2><Dog />我的毛孩</h2>
        <button aria-label="關閉毛孩資料" popoverTarget="pet-profile" popoverTargetAction="hide"><X /></button>
      </div>
      <p>可自由選填。開啟地點時會比對條款，不會減少搜尋結果。</p>
      {fields.map(([key, label, options]) => (
        <label key={key}>{label}
          <select value={profile[key] ?? ""} onChange={event => {
            const next = { ...profile, [key]: event.target.value };
            if (!event.target.value) delete next[key];
            update(next);
          }}>
            <option value="">未指定</option>
            {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      ))}
      <small role="status">{error ? "無法儲存，重新整理後會重設。" : "資料只保存在這個瀏覽器。"}</small>
      <div className="pet-actions">
        <button disabled={!Object.keys(profile).length} onClick={() => update({})}>清除資料</button>
        <button className="primary" popoverTarget="pet-profile" popoverTargetAction="hide">完成</button>
      </div>
    </section>
  );
}

function compare(place: Place, profile: PetProfile) {
  const { tags } = place;
  const conflicts: string[] = [];
  const warnings: string[] = [];
  const matches: string[] = [];
  if (profile.size === "large") {
    if (!tags.large_dog_friendly) conflicts.push("此地點不接待大型犬。");
    else matches.push("大型犬友善");
  } else if (profile.size) {
    matches.push(profile.size === "small" ? "未列出小型犬限制" : "未列出中型犬限制");
  }
  if (profile.gear === "leash") {
    if (tags.need_stroller_or_bag) conflicts.push("需使用推車或提袋，只有牽繩不夠。");
    else if (!tags.is_ground_friendly) conflicts.push("毛孩不可落地，請先確認攜帶方式。");
    else matches.push("可牽繩落地");
  } else if (profile.gear === "carrier") {
    matches.push(tags.need_stroller_or_bag ? "已備妥推車或提籠" : "免推車提袋");
  }
  if (profile.temperament === "sensitive") {
    if (tags.pet_type?.includes("貓")) conflicts.push("這裡有" + tags.pet_type + "，不建議帶對貓敏感的毛孩前往。");
    else if (tags.has_resident_pet && !tags.pet_type) warnings.push("店內有常駐毛孩，請先確認是否有貓。");
    else matches.push("未列出店貓");
  } else if (profile.temperament === "nervous") {
    if (tags.has_resident_pet) warnings.push("店內有" + (tags.pet_type || "常駐毛孩") + "，請留意毛孩的情緒。");
    else warnings.push("毛孩容易緊張，建議先確認現場人潮與其他寵物的狀況。");
  } else if (profile.temperament === "social") {
    matches.push(tags.pet_type ? "店內有" + tags.pet_type : "未列出店狗或店貓");
  }
  if (profile.food === "menu") {
    if (tags.has_pet_menu) matches.push("提供寵物餐");
    else conflicts.push("此地點不提供寵物餐。");
  } else if (profile.food === "water") {
    if (tags.free_water_bowl) matches.push("提供水碗");
    else warnings.push("此地點未提供水碗，記得自備。");
  }
  if (conflicts.length) return { tone: "no", title: "條件有衝突", Icon: CircleAlert, text: [...conflicts, ...warnings].join("") };
  if (warnings.length) return { tone: "warn", title: "避坑提醒", Icon: TriangleAlert, text: warnings.join("") };
  return { tone: "yes", title: "已填條件相符", Icon: CircleCheck, text: matches.join("、") + "。" };
}

export function Compatibility({ place, profile }: { place: Place; profile: PetProfile }) {
  const { tone, title, Icon, text } = compare(place, profile);
  const complete = Object.keys(profile).length === fields.length && tone === "yes";
  useEffect(() => {
    if (!complete) return;
    const frame = requestAnimationFrame(celebrate);
    return () => {
      cancelAnimationFrame(frame);
      window.confetti?.reset();
    };
  }, [complete]);
  return (
    <section className={"compatibility " + tone} aria-label="毛孩避坑相容器">
      <div className="pet-title">
        <strong><Icon />{complete ? "4 項條件全符合" : title}</strong>
        <button popoverTarget="pet-profile">調整資料</button>
      </div>
      <div aria-live="polite">{text}</div>
    </section>
  );
}
