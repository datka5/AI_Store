import { StorefrontClient } from "@/components/StorefrontClient";
import { getCurrentUser } from "@/lib/auth";
import { getStoreData, getUserOrders } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  try {
    const [{ config, categories }, currentUser] = await Promise.all([
      getStoreData(false),
      getCurrentUser(),
    ]);
    const initialOrders = currentUser
      ? await getUserOrders(currentUser.id)
      : [];

    return (
      <StorefrontClient
        config={config}
        categories={categories}
        currentUser={currentUser}
        initialOrders={initialOrders}
      />
    );
  } catch (error) {
    console.error("Database connection error on HomePage:", error);
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060b16] p-6 text-slate-200">
        <div className="max-w-md rounded-2xl border border-rose-500/30 bg-[#0b1324] p-6 text-center">
          <h1 className="text-lg font-bold text-white">
            Chưa kết nối được MySQL Database
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Hãy đảm bảo Docker MySQL đang chạy (<code>docker compose up -d</code>
            ) và đã đồng bộ schema + seed dữ liệu.
          </p>
        </div>
      </div>
    );
  }
}
