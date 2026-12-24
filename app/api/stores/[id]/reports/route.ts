import { reportDetailsLimit, reportOptions } from "@/app/places";
import { missingStore, readSubmission, storeFor, withDatabase } from "../../../feedback";

export async function POST(request: Request, context: RouteContext<"/api/stores/[id]/reports">) {
  const store = storeFor((await context.params).id);
  if (!store) return missingStore();
  const input = await readSubmission(request);
  if (input instanceof Response) return input;
  const { body, requestId } = input;
  const reasons = body.reasons;
  if (!Array.isArray(reasons) || !reasons.length || reasons.length > reportOptions.length ||
      !reasons.every(reason => reportOptions.includes(reason))) {
    return Response.json({ error: "請勾選有效的回報項目。" }, { status: 400 });
  }
  const details = body.details ?? "";
  if (typeof details !== "string" || details.includes("\0") || details.length > reportDetailsLimit) {
    return Response.json({ error: `請輸入 ${reportDetailsLimit} 字以內的詳細說明。` }, { status: 400 });
  }
  return withDatabase(async sql => {
    const rows = await sql`
      INSERT INTO pet_reports (request_id, store_id, reasons, details)
      VALUES (${requestId}, ${store.id}, ${JSON.stringify([...new Set(reasons)])}::jsonb, ${details.trim() || null})
      ON CONFLICT (request_id) DO NOTHING RETURNING store_id
    `;
    return Response.json({ received: true }, { status: rows.length ? 201 : 200 });
  });
}
