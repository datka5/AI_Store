import { redirect } from "next/navigation";
import { ProfileClient } from "@/components/ProfileClient";
import { getCurrentUser } from "@/lib/auth";
import { getAccountStats, getStoreData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [{ config, categories }, stats] = await Promise.all([
    getStoreData(false),
    getAccountStats(user.id, user.createdAt),
  ]);

  return (
    <ProfileClient
      config={config}
      categories={categories}
      initialUser={user}
      tier={stats.tier}
    />
  );
}
