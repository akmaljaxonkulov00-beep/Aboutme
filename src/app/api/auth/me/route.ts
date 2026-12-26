import { getSession } from "@/lib/auth";
import { jsonOk } from "@/lib/http";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return jsonOk({ authenticated: false, role: null, displayName: null });
  }
  // Never leak email for guests!
  return jsonOk({
    authenticated: true,
    role: session.role,
    displayName: session.displayName,
  });
}
