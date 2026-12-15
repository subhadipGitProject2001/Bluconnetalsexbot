import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { OverviewDashboard } from "@/components/overview-dashboard";
import { auth } from "@/lib/auth";

export default async function Home() {
  let session;
  try {
    session = await auth.api.getSession({ headers: await headers() });
  } catch {
    redirect("/sign-in?service=database");
  }
  if (!session?.user) redirect("/sign-in");
  return <OverviewDashboard />;
}
