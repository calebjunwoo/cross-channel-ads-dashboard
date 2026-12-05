import { redirect } from "next/navigation";
import { currentUser } from "@/lib/connections";
import DashboardClient from "@/app/dashboard/dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/");
  return <DashboardClient name={user.name} email={user.email} />;
}
