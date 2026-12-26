import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession, isAllowedAdminEmail } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminClientApp } from "@/components/admin/AdminClientApp";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "admin" || !isAllowedAdminEmail(session.emailPrivate)) {
    redirect("/admin/login");
  }

  return (
    <AdminShell adminEmail={session.emailPrivate}>
      <Suspense fallback={<div className="p-10 text-sm text-[#9c978c]">Yuklanmoqda...</div>}>
        <AdminClientApp />
      </Suspense>
    </AdminShell>
  );
}
