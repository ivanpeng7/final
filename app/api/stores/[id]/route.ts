import { missingStore, storeFor } from "../../feedback";

export async function GET(_request: Request, context: RouteContext<"/api/stores/[id]">) {
  const { id } = await context.params;
  const store = storeFor(id);
  if (!store) return missingStore();
  return Response.json(store);
}
