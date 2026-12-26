import { destroyCurrentSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { verifySameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return jsonError("Cross-origin request rejected.", 403);
  }
  await destroyCurrentSession();
  return jsonOk({ loggedOut: true });
}
