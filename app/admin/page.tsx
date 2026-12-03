import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { admins } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import EduDashboard from "@/components/edu-dashboard";
import SignOut from "@/components/sign-out";

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/admin/login");
  const authorized = await db
    .select({ userId: admins.userId })
    .from(admins)
    .where(eq(admins.userId, session.user.id))
    .limit(1);
  if (!authorized.length)
    return (
      <main className="access-page">
        <h1>Administrator access required</h1>
        <p>
          This account is not authorized to access the management workspace.
        </p>
        <SignOut />
      </main>
    );
  return <EduDashboard />;
}
