import { redirect } from "next/navigation";
import { OverviewDashboard } from "@/components/overview-dashboard";
import { getCurrentAdministrator, listAdministrators } from "@/lib/admin-access";

export default async function Home() {
  let administrator: Awaited<ReturnType<typeof getCurrentAdministrator>>;
  try {
    administrator = await getCurrentAdministrator();
  } catch {
    redirect("/sign-in?service=database");
  }

  if (!administrator) redirect("/sign-in");

  let administrators: Awaited<ReturnType<typeof listAdministrators>>;
  try {
    administrators = await listAdministrators();
  } catch {
    redirect("/sign-in?service=database");
  }

  return <OverviewDashboard initialAdministrators={administrators} />;
}
