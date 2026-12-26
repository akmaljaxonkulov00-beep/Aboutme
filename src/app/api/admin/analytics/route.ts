import { jsonOk, withAdminApi } from "@/lib/http";
import { getDashboardAnalytics } from "@/lib/queries";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.analytics", async () => {
    const data = await getDashboardAnalytics();
    return jsonOk(data);
  });
}
