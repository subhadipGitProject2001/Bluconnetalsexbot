import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { hasAdminAccess } from "@/lib/admin-access";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return new Response(null, { status: 401, headers: noStoreHeaders });
  }

  if (!(await hasAdminAccess(session.user.id))) {
    return new Response(null, { status: 403, headers: noStoreHeaders });
  }

  return new Response(null, { status: 204, headers: noStoreHeaders });
}
