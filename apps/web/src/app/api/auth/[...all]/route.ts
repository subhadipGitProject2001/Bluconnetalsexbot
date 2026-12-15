import { auth } from "@/lib/auth";

async function handleAuth(request: Request) {
  const path = new URL(request.url).pathname;
  if (path.endsWith("/sign-up/email")) {
    return Response.json({ message: "Self-service registration is disabled." }, { status: 404 });
  }
  return auth.handler(request);
}

export const GET = handleAuth;
export const POST = handleAuth;
