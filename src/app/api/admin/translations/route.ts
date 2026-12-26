import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { jsonOk, withAdminApi } from "@/lib/http";
import { getAvailableLocales } from "@/lib/i18n/config";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.translations", async () => {
    const db = await getDb();
    const [thoughts, creations, books, achievements, interests, principles, goals, annualReviews] =
      await Promise.all([
        db.select().from(schema.thoughts),
        db.select().from(schema.creations),
        db.select().from(schema.books),
        db.select().from(schema.achievements),
        db.select().from(schema.interests),
        db.select().from(schema.principles),
        db.select().from(schema.goals),
        db.select().from(schema.annualReviews),
      ]);

    const pack = <T extends { id: string; translations: Record<string, Record<string, unknown>> }>(
      type: string,
      rows: T[],
      labelFn: (r: T) => string
    ) =>
      rows.map((r) => ({
        type,
        id: r.id,
        label: labelFn(r),
        locales: getAvailableLocales(r.translations as Record<string, Record<string, unknown>>),
      }));

    const matrix = [
      ...pack("thoughts", thoughts as never[], (r: { translations: Record<string, { title?: string }>; slug: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.slug),
      ...pack("creations", creations as never[], (r: { translations: Record<string, { title?: string }>; slug: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.slug),
      ...pack("books", books as never[], (r: { translations: Record<string, { title?: string }>; author: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.author),
      ...pack("achievements", achievements as never[], (r: { translations: Record<string, { title?: string }>; slug: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.slug),
      ...pack("interests", interests as never[], (r: { translations: Record<string, { title?: string }>; slug: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.slug),
      ...pack("principles", principles as never[], (r: { translations: Record<string, { title?: string }>; slug: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.slug),
      ...pack("goals", goals as never[], (r: { translations: Record<string, { title?: string }>; slug: string }) => r.translations?.uz?.title || r.translations?.ru?.title || r.translations?.en?.title || r.slug),
      ...pack("annual-reviews", annualReviews as never[], (r: { year: number }) => String(r.year)),
    ];

    return jsonOk(matrix);
  });
}
