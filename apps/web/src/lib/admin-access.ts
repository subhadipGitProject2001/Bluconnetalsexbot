import { asc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminAccess, authUser } from "@/lib/database-schema";

export type AdministratorSummary = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export async function hasAdminAccess(userId: string) {
  const [grant] = await db
    .select({ userId: adminAccess.userId })
    .from(adminAccess)
    .where(eq(adminAccess.userId, userId))
    .limit(1);

  return Boolean(grant);
}

export async function getCurrentAdministrator() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  return (await hasAdminAccess(session.user.id)) ? session.user : null;
}

export async function listAdministrators(): Promise<AdministratorSummary[]> {
  const administrators = await db
    .select({
      id: authUser.id,
      name: authUser.name,
      email: authUser.email,
      createdAt: adminAccess.createdAt,
    })
    .from(adminAccess)
    .innerJoin(authUser, eq(adminAccess.userId, authUser.id))
    .orderBy(asc(authUser.email));

  return administrators.map((administrator) => ({
    ...administrator,
    createdAt: administrator.createdAt.toISOString(),
  }));
}
