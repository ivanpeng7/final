import { missingStore, readSubmission, storeFor, withDatabase } from "../../../feedback";

type Context = RouteContext<"/api/stores/[id]/reviews">;

export async function GET(_request: Request, context: Context) {
  const store = storeFor((await context.params).id);
  if (!store) return missingStore();
  return withDatabase(async sql => {
    const rows = await sql`
      SELECT author, pet_type, rating, comment,
        to_char(created_at AT TIME ZONE 'Asia/Taipei', 'YYYY-MM-DD') AS date
      FROM pet_reviews WHERE store_id = ${store.id}
      ORDER BY created_at DESC, request_id DESC
    `;
    return Response.json([...rows, ...store.reviews], { headers: { "Cache-Control": "no-store" } });
  });
}

export async function POST(request: Request, context: Context) {
  const store = storeFor((await context.params).id);
  if (!store) return missingStore();
  const input = await readSubmission(request);
  if (input instanceof Response) return input;
  const { body, requestId } = input;
  const { author = "", pet_type: pet = "", rating, comment } = body;
  if (typeof author !== "string" || author.length > 32 || typeof pet !== "string" || pet.length > 45 ||
      typeof rating !== "number" || rating < 0 || rating > 5 || !Number.isInteger(rating * 2) ||
      typeof comment !== "string" || !comment.trim() || comment.length > 800 ||
      [author, pet, comment].some(text => text.includes("\0"))) {
    return Response.json({ error: "請檢查暱稱、毛孩體型、評分和留言內容。" }, { status: 400 });
  }
  return withDatabase(async sql => {
    const rows = await sql`
      INSERT INTO pet_reviews (request_id, store_id, author, pet_type, rating, comment)
      VALUES (${requestId}, ${store.id}, ${author.trim() || "熱心飼主"}, ${pet.trim() || "寵物飼主"}, ${rating}, ${comment.trim()})
      ON CONFLICT (request_id) DO NOTHING
      RETURNING author, pet_type, rating, comment,
        to_char(created_at AT TIME ZONE 'Asia/Taipei', 'YYYY-MM-DD') AS date
    `;
    if (!rows.length) return Response.json({ duplicate: true });
    return Response.json(rows[0], { status: 201 });
  });
}
