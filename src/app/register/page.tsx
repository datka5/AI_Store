import { AuthCard } from "@/components/AuthCard";
import { getStoreData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  let storeName = "AI Store";
  let tagline = "Bảng báo giá tài khoản AI & Dịch vụ số";
  try {
    const { config } = await getStoreData(false);
    storeName = config.storeName;
    tagline = config.slogan || tagline;
  } catch {
    // fallback if DB unavailable
  }

  return (
    <AuthCard initialMode="register" storeName={storeName} tagline={tagline} />
  );
}
