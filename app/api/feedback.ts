import { neon } from "@neondatabase/serverless";
import stores from "@/stores-v3.json";

let ready: ReturnType<typeof connect> | undefined;

async function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("缺少資料庫連線設定");
  const sql = neon(url);
  // 多個執行個體首次連線時，依序建立資料表。
  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(81037362)`,
    sql`CREATE TABLE IF NOT EXISTS pet_reviews (
      request_id uuid PRIMARY KEY,
      store_id integer NOT NULL,
      author varchar(32) NOT NULL,
      pet_type varchar(45) NOT NULL,
      rating double precision NOT NULL CHECK (rating BETWEEN 0 AND 5),
      comment varchar(800) NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`,
    sql`CREATE INDEX IF NOT EXISTS pet_reviews_by_store ON pet_reviews (store_id, created_at DESC)`,
    sql`CREATE TABLE IF NOT EXISTS pet_reports (
      request_id uuid PRIMARY KEY,
      store_id integer NOT NULL,
      reasons jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`,
    sql`ALTER TABLE pet_reports ADD COLUMN IF NOT EXISTS details text`,
  ]);
  return sql;
}

export async function withDatabase(run: (sql: Awaited<ReturnType<typeof connect>>) => Promise<Response>) {
  try {
    ready ??= connect().catch(error => {
      ready = undefined;
      throw error;
    });
    return await run(await ready);
  } catch {
    return Response.json({ error: "暫時無法連線到資料庫，請稍後再試。" }, { status: 503 });
  }
}

export function storeFor(id: string) {
  return stores.find(place => String(place.id) === id);
}

export function missingStore() {
  return Response.json({ error: "找不到地點。" }, { status: 404 });
}

export async function readSubmission(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return Response.json({ error: "請使用 JSON 格式。" }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 8192) {
    return Response.json({ error: "送出的內容太長。" }, { status: 413 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "請檢查送出的資料。" }, { status: 400 });
  }
  const requestId = request.headers.get("Idempotency-Key") ?? crypto.randomUUID();
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(requestId)) {
    return Response.json({ error: "送出識別碼格式錯誤。" }, { status: 400 });
  }
  return { body: body as Record<string, unknown>, requestId };
}
