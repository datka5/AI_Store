import { AdminClient } from "@/components/AdminClient";
import { getCurrentUser, isAdminAuthenticated } from "@/lib/auth";
import {
  getAllDepositsForAdmin,
  getAllOrdersForAdmin,
  getStoreData,
  getUsersForAdmin,
} from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [authenticated, currentUser] = await Promise.all([
    isAdminAuthenticated(),
    getCurrentUser(),
  ]);
  const [{ config, categories }, users, orders, deposits] = await Promise.all([
    getStoreData(authenticated),
    authenticated ? getUsersForAdmin() : Promise.resolve([]),
    authenticated ? getAllOrdersForAdmin() : Promise.resolve([]),
    authenticated ? getAllDepositsForAdmin() : Promise.resolve([]),
  ]);

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialConfig={config}
      initialCategories={categories}
      initialUsers={users}
      initialOrders={orders}
      initialDeposits={deposits}
      currentUserId={currentUser?.id ?? null}
    />
  );
}
