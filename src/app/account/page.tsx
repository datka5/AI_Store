import { redirect } from "next/navigation";
import { AccountClient } from "@/components/AccountClient";
import { getCurrentUser } from "@/lib/auth";
import { getAccountStats, getStoreData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [{ config, categories }, stats] = await Promise.all([
    getStoreData(false),
    getAccountStats(user.id, user.createdAt),
  ]);

  return (
    <AccountClient
      config={config}
      categories={categories}
      user={user}
      stats={stats}
    />
  );
}
