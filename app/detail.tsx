import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Camera, Check, Clock3, Flag, MapPin, Navigation, Phone, Share2, Timer,
  TriangleAlert, X, Star, MessageCircle, PawPrint,
} from "lucide-react";
import { rules, readLocal, reportDetailsLimit, reportOptions, type Place, type Review } from "./places";
import { Dialog, Favorite, Photo, Rating, type FavoriteProps } from "./widgets";
import { PlaceMap } from "./place-map";
import { streetViewUrl } from "./street-view";
import { Compatibility, type PetProfile } from "./pet-profile";

function useSubmission(url: string) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const last = useRef<{body: string; id: string} | null>(null);
  async function send(data: object) {
    const body = JSON.stringify(data);
    if (last.current?.body !== body) last.current = {body, id: crypto.randomUUID()};
    setPending(true);
    setError("");
    try {
      const response = await fetch(url, {
        method: "POST", body, signal: AbortSignal.timeout(15000),
        headers: {"Content-Type": "application/json", "Idempotency-Key": last.current.id},
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "送出失敗，請再試一次。");
        return false;
      }
      last.current = null;
      return true;
    } catch {
      setError("無法確認送出結果，請再試一次。");
      return false;
    } finally {
      setPending(false);
    }
  }
  return {pending, error, send};
}

function Report({ place, close, sent }: { place: Place; close: () => void; sent: () => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [details, setDetails] = useState("");
  const {pending, error, send} = useSubmission("/api/stores/" + place.id + "/reports");
  return (
    <Dialog className="report-dialog" title="回報異動" close={close}>
      <form className="report" onSubmit={async event => {
        event.preventDefault();
        if (!pending && chosen.length && await send({ reasons: chosen, details: details.trim() })) sent();
      }}>
        <div className="report-heading">
          <h2><Flag />回報異動</h2>
          <p>{place.name}</p>
        </div>
        <div className="report-columns">
          <fieldset disabled={pending}>
            <legend>異動項目 <small>至少選一項，可複選</small></legend>
            <div className="report-options">
              {reportOptions.map(option => (
                <label key={option}>
                  <input type="checkbox" checked={chosen.includes(option)}
                    onChange={e => setChosen(e.target.checked ? [...chosen, option] : chosen.filter(c => c !== option))} />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="report-description">
            <label htmlFor="report-details">詳細說明 <small>選填</small></label>
            <textarea id="report-details" name="details" disabled={pending} rows={6}
              placeholder="例如，店家公告週一公休，週二到週日營業至晚上 8 點。"
              value={details} maxLength={reportDetailsLimit} aria-describedby="report-count"
              onChange={e => setDetails(e.target.value)} />
            <small id="report-count">{details.length} / {reportDetailsLimit} 字</small>
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="report-footer">
          <small>回報僅供管理者查看，不會公開。</small>
          <button className="primary" disabled={pending || !chosen.length}>{pending ? "送出中…" : "送出回報"}</button>
        </div>
      </form>
    </Dialog>
  );
}

function Reviews({ place }: {place: Place}) {
  const key = "pet-map:reviews:" + place.id;
  const [local] = useState(() => {
    const saved = readLocal<Review[]>(key, []);
    return Array.isArray(saved) ? saved.filter(r => r && typeof r.comment === "string" && typeof r.rating === "number") : [];
  });
  const url = "/api/stores/" + place.id + "/reviews";
  const {pending, error, send} = useSubmission(url);
  const [message, setMessage] = useState("");
  const [reviews, setReviews] = useState(place.reviews);
  const [loadFailed, setLoadFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(url, {
          cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setReviews(data);
          setLoadFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true);
      }
    }
    refresh();
    return () => controller.abort();
  }, [url, revision]);
  const all = [...reviews, ...local];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const field = (name: string) => String(values.get(name) ?? "").trim();
    if (!field("comment")) return setMessage("請先輸入心得。");
    setMessage("");
    const saved = await send({
      author: field("author") || "熱心飼主", pet_type: field("pet") || "寵物飼主",
      rating: Number(field("rating")), comment: field("comment"),
    });
    if (!saved) return;
    setRevision(value => value + 1);
    setMessage("已發布留言，其他訪客也能看到。");
    form.reset();
  }

  return (
    <section className="reviews">
      <h3><MessageCircle />飼主評價（{all.length}）</h3>
      {loadFailed && <p role="status">無法載入最新評價。<button onClick={() => setRevision(value => value + 1)}>重新載入</button></p>}
      {all.map((review, index) => (
        <article key={all.length - index}>
          <div><strong>{review.author}</strong><Rating value={review.rating} /></div>
          <small>{review.pet_type} · {review.date}{index >= reviews.length && " · 僅自己可見"}</small>
          <p>{review.comment}</p>
        </article>
      ))}
      <form onSubmit={submit}>
        <h3>分享你的體驗</h3>
        <div className="fields">
          <input disabled={pending} name="author" maxLength={32} aria-label="暱稱" placeholder="暱稱（選填）" />
          <input disabled={pending} name="pet" maxLength={45} aria-label="毛孩體型" placeholder="例：大型犬（選填）" />
        </div>
        <label>友善度
          <select disabled={pending} name="rating" defaultValue="5">
            {[5,4.5,4,3.5,3,2.5,2,1.5,1,0.5,0].map(r => <option value={r} key={r}>{r.toFixed(1)} 星</option>)}
          </select>
        </label>
        <textarea disabled={pending} name="comment" required maxLength={800} rows={3} placeholder="這次帶毛孩來，有什麼值得分享的事？" aria-label="留言內容" />
        <small>送出後，所有訪客都能看到這則留言。</small>
        <button className="primary" disabled={pending}>{pending ? "發布中…" : "送出留言"}</button>
        <div role="status">{message || error}</div>
      </form>
    </section>
  );
}

const termOrder = { yes: 0, warn: 1, no: 2 };

function getTerms(place: Place) {
  return rules.map(([tag, yes, no]) => {
    const enabled = place.tags[tag];
    const holiday = tag === "time_limit" && !enabled && place.time_limit_desc.includes("假日");
    const restriction = tag === "need_stroller_or_bag" || tag === "time_limit";
    const status = restriction ? (enabled || holiday ? "warn" : "yes") : (enabled ? "yes" : "no");
    const label = holiday ? "假日有限時" : enabled ? yes : no;
    return { tag, status, label } as const;
  }).sort((a, b) => termOrder[a.status] - termOrder[b.status]);
}

export function Details({ place, profile, close, ...favorite }: FavoriteProps & {
  place: Place; profile: PetProfile; close: () => void;
}) {
  const [report, setReport] = useState(false);
  const [message, setMessage] = useState("");
  const [reported, setReported] = useState(false);
  useEffect(() => {
    if (!reported) return;
    const timer = setTimeout(() => setReported(false), 3000);
    return () => clearTimeout(timer);
  }, [reported]);
  const [manualLink, setManualLink] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const locations = useMemo(() => [place], [place]);
  const coordinates = [place.lat, place.lng].join(",");
  const address = place.address?.trim();
  const streetView = streetViewUrl(address);
  useEffect(() => {
    const previous = document.activeElement;
    panel.current?.focus({preventScroll: true});
    return () => { if (previous instanceof HTMLElement) previous.focus({preventScroll: true}); };
  }, []);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: place.name, text: "寵物友善地點：" + place.name, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("已複製地點連結");
    } catch {
      setManualLink(url);
      setMessage("請選取並複製下方連結");
    }
  }
  return (
    <div ref={panel} tabIndex={-1} className="details" role="region" aria-label="地點詳情"
      onKeyDown={e => { if (e.key === "Escape" && !report) close(); }}>
      <div className="detail-hero">
        <Photo place={place} eager />
        {streetView && <a className="street-shortcut" href={streetView} target="_blank" rel="noreferrer">
          <Camera />查看街景
        </a>}
        <button className="circle back" aria-label="關閉詳情" onClick={close}><X /></button>
        <Favorite {...favorite} name={place.name} />
      </div>
      <div className="detail-content">
        {Object.keys(profile).length > 0 && <Compatibility place={place} profile={profile} />}
        <h2>{place.name}</h2>
        <div className="detail-meta">
          <span className="stars" aria-label={`寵物友善度 ${place.friendly_rating_stars} 星`}>
            {[0,1,2,3,4].map(i => <span key={i}><Star /><i style={{width: Math.min(1, Math.max(0, place.friendly_rating_stars - i)) * 100 + "%"}}><Star /></i></span>)}
            {place.friendly_rating_stars.toFixed(1)}
          </span>
          {place.cuisine_type}
        </div>
        <p>{place.note}</p>
        {!Object.keys(profile).length && <button className="check-pet" popoverTarget="pet-profile">
          <PawPrint />填寫我的毛孩，比對友善條款
        </button>}
        <dl>
          <dt><Phone />聯絡電話</dt><dd><a href={"tel:" + place.phone.split(" ")[0]}>{place.phone}</a></dd>
          <dt><Clock3 />營業時間</dt><dd>{place.opening_hours}</dd>
          <dt><Timer />時間限制</dt><dd>{place.time_limit_desc}</dd>
          <dt><MapPin />地址</dt><dd>{address || "未提供地址，無法查看街景"}</dd>
        </dl>
        <div className="actions">
          <a className="primary" href={"https://www.google.com/maps/dir/?api=1&destination=" + coordinates} target="_blank" rel="noreferrer"><Navigation />Google 地圖導航</a>
          {streetView ? (
            <a href={streetView} target="_blank" rel="noreferrer" title="開啟此地址在 Google 地圖上的街景">
              <Camera />查看街景
            </a>
          ) : (
            <button disabled><Camera />暫無街景</button>
          )}
          <button onClick={share}><Share2 />分享</button>
          <button onClick={() => setReport(true)}><Flag />回報異動</button>
        </div>
        <div role="status">{message}</div>
        {manualLink && <input readOnly aria-label="地點連結" value={manualLink} onFocus={e => e.target.select()} />}
        <h3><PawPrint />寵物友善條款</h3>
        <div className="terms">
          {getTerms(place).map(({ tag, status, label }) => {
            const Icon = status === "warn" ? TriangleAlert : status === "yes" ? Check : X;
            return <span key={tag} className={status}><Icon />{label}</span>;
          })}
        </div>
        {place.tags.pet_type && <p>店內毛孩・{place.tags.pet_type}</p>}
        <PlaceMap compact places={locations} selected={place} />
        <Reviews place={place} />
      </div>
      {reported && <div role="status" className="report-toast"><Check />已收到回報，謝謝你的提醒！</div>}
      {report && <Report place={place} close={() => setReport(false)} sent={() => {
        setReport(false);
        setReported(true);
      }} />}
    </div>
  );
}
