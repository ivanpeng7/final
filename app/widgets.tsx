import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Camera, Heart, MapPin, Star, X } from "lucide-react";
import { illustration, rules, type Place } from "./places";

declare global {
  interface Window {
    confetti?: { (options: object): void; reset(): void };
    countUp?: { CountUp: new (target: HTMLElement, end: number, config: object) => {
      start(): void; reset(): void; error: string;
    }};
  }
}

export function Dialog({ title, close, children, className = "" }: {
  title: string; close: () => void; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className={className} aria-label={title} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="dialog-content">
        <button className="circle close" aria-label="關閉" onClick={close}><X /></button>
        {children}
      </div>
    </dialog>
  );
}

const steps = [
  ["找出適合毛孩的地點", "勾選可落地、大型犬友善等條件。選擇公園綠地時，會自動清除餐廳分類和不適用的條件。"],
  ["毛孩避坑相容器", "點「我的毛孩」填寫體型、配備、個性或用餐需求。點開地點就能看到比對結果，例如只有牽繩卻需要推車。所有欄位都可選填。"],
  ["看街景，分享出訪心得", "點「查看街景」確認入口，查看限時規定或撥電話詢問。到訪後可以公開留言，發現資料有誤時請按「回報異動」。"],
];

export function Onboarding({ close }: {close: () => void}) {
  const [step, setStep] = useState(0);
  return (
    <Dialog className="guide" title="使用指南" close={close}>
      <div className="guide-art" />
      <div className="guide-body">
        <div className="dots" aria-label={`第 ${step + 1} 步，共 3 步`}>
          {steps.map(([title], i) => <i key={title} className={i === step ? "current" : ""} />)}
        </div>
        <div aria-live="polite"><h2>{steps[step][0]}</h2><p>{steps[step][1]}</p></div>
        <div className="guide-nav">
          <button onClick={() => step ? setStep(step - 1) : close()}>{step ? "上一步" : "跳過"}</button>
          <button className="primary" onClick={() => step === 2 ? close() : setStep(step + 1)}>
            {step === 2 ? "開始探索" : "下一步"}
          </button>
        </div>
      </div>
    </Dialog>
  );
}

export function Count({ count }: { count: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  useEffect(() => {
    const startVal = prev.current;
    prev.current = count;
    const target = ref.current!;
    target.textContent = String(count);
    if (!window.countUp || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = new window.countUp.CountUp(target, count, { startVal, duration: 0.6 });
    if (!animation.error) animation.start();
    return () => animation.reset();
  }, [count]);
  return <span ref={ref} className="count" aria-label={String(count)}>{count}</span>;
}

export function EmptyAnimation() {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const player = document.createElement("dotlottie-player");
    player.setAttribute("autoplay", "");
    player.setAttribute("loop", "");
    player.setAttribute("src", "https://assets2.lottiefiles.com/packages/lf20_syqnfe7c.json");
    container.current?.append(player);
    return () => player.remove();
  }, []);
  return <div className="empty-art" aria-hidden ref={container} />;
}

export function Photo({ place, eager = false }: { place: Place; eager?: boolean }) {
  return (
    <div className="photo">
      <Image src={illustration(place)} unoptimized loading={eager ? "eager" : "lazy"} fill alt={place.name + " 示意圖"} />
      <span className="source"><Camera />示意圖</span>
    </div>
  );
}

export type FavoriteProps = { favorite: boolean; toggle: () => void };

export function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.confetti?.({ particleCount: 40, spread: 60, origin: { y: 0.8 },
    colors: ["#2EC4B6", "#FF9F1C", "#E71D36"] });
}

export function Favorite({ favorite, toggle, name }: FavoriteProps & {name: string}) {
  return <button className="circle favorite" aria-pressed={favorite}
    aria-label={(favorite ? "取消收藏 " : "收藏 ") + name} onClick={toggle}>
    <Heart fill={favorite ? "currentColor" : "none"} />
  </button>;
}

export function Rating({ value, label = "友善度" }: { value: number; label?: string }) {
  return <span className="rating" role="img" aria-label={`${label} ${value} 星`}><Star />{value.toFixed(1)}</span>;
}

export function FavoritesGuide({ example }: { example?: Place }) {
  const review = example?.reviews[0];
  return (
    <section className="favorites-guide" aria-labelledby="favorites-title">
      <div>
        <h1 id="favorites-title"><Heart />我的收藏</h1>
        <p><strong>評分標準</strong>　卡片上的 0～5 星代表本站收錄的寵物友善度，星數越高越友善。
          飼主評價是個別到訪心得，不會改變卡片星等。</p>
      </div>
      {example && review && (
        <div className="rating-example">
          <strong>以 {example.name} 為例</strong>
          <div><span>地點友善度</span><Rating value={example.friendly_rating_stars} /></div>
          <div><span>一位飼主的評價</span><Rating label="飼主評價" value={review.rating} /></div>
        </div>
      )}
    </section>
  );
}

const shortLabels: Partial<Record<keyof Place["tags"], string>> = {
  need_stroller_or_bag: "需推車或袋", has_resident_pet: "有店寵", has_pet_menu: "寵物餐",
  indoor_allowed: "可入室內", free_water_bowl: "有水碗",
};

export function PlaceCard({ place, active, open, eager, ...favorite }: FavoriteProps & {
  place: Place; active: boolean; open: () => void; eager: boolean;
}) {
  const badges = rules.filter(([tag]) => place.tags[tag]).slice(0, 3);
  return (
    <article className={"card" + (active ? " active" : "")}>
      <button className="card-main" onClick={open} aria-label={"查看 " + place.name}>
        <Photo place={place} eager={eager} />
        <div className="card-body">
          <div className="card-title">
            <strong className={place.name.length > 24 ? "long-name" : ""}>{place.name}</strong>
            <Rating value={place.friendly_rating_stars} />
          </div>
          <div className="district"><MapPin /><span>{place.district} · {place.cuisine_type}</span></div>
          <div className="badges">
            {badges.map(([key, label, , Icon]) => <span key={key}><Icon />{shortLabels[key] ?? label}</span>)}
          </div>
        </div>
      </button>
      <Favorite {...favorite} name={place.name} />
    </article>
  );
}
