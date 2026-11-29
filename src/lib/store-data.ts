import { prisma } from "@/lib/prisma";
import { computeMemberTier } from "@/lib/tier";
import type {
  AccountStatsDTO,
  CategoryDTO,
  OrderDTO,
  ShopConfigDTO,
  UserDTO,
} from "@/types/store";

const DEFAULT_CONFIG: ShopConfigDTO = {
  id: 1,
  storeName: "AI Store",
  slogan: "Bảng báo giá tài khoản AI & Dịch vụ số uy tín",
  announcement: "",
  zaloUrl: "",
  telegramUrl: "",
  facebookUrl: "",
  phone: "",
  supportNote: "Liên hệ trực tiếp để được tư vấn và kích hoạt nhanh.",
  depositNote:
    "Chuyển khoản theo nội dung: NAP <Tên đăng nhập>. Nhắn Zalo / Telegram để Admin cộng số dư ngay.",
};

export async function getStoreData(includeHidden = false): Promise<{
  config: ShopConfigDTO;
  categories: CategoryDTO[];
}> {
  const configRow = await prisma.shopConfig.findUnique({ where: { id: 1 } });

  const categories = await prisma.category.findMany({
    where: includeHidden ? undefined : { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: {
      brands: {
        where: includeHidden ? undefined : { isVisible: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          products: {
            where: includeHidden ? undefined : { isVisible: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          },
        },
      },
    },
  });

  return {
    config: configRow
      ? {
          id: configRow.id,
          storeName: configRow.storeName,
          slogan: configRow.slogan,
          announcement: configRow.announcement,
          zaloUrl: configRow.zaloUrl,
          telegramUrl: configRow.telegramUrl,
          facebookUrl: configRow.facebookUrl,
          phone: configRow.phone,
          supportNote: configRow.supportNote,
          depositNote: configRow.depositNote ?? DEFAULT_CONFIG.depositNote,
        }
      : DEFAULT_CONFIG,
    categories,
  };
}

export async function getUsersForAdmin(): Promise<UserDTO[]> {
  const rows = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      username: true,
      email: true,
      fullName: true,
      avatar: true,
      role: true,
      status: true,
      balance: true,
      phone: true,
      telegram: true,
      occupation: true,
      hometown: true,
      isVerified: true,
      note: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return rows.map((u) => ({
    ...u,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
  }));
}

export async function getUserOrders(userId: number): Promise<OrderDTO[]> {
  const rows = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return rows.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function getAllOrdersForAdmin(): Promise<OrderDTO[]> {
  const rows = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: {
        select: { username: true, email: true },
      },
    },
  });

  return rows.map((o) => ({
    id: o.id,
    orderCode: o.orderCode,
    userId: o.userId,
    username: o.user.username,
    userEmail: o.user.email,
    productId: o.productId,
    brandName: o.brandName,
    productName: o.productName,
    price: o.price,
    status: o.status,
    deliveryInfo: o.deliveryInfo,
    userNote: o.userNote,
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function getAccountStats(
  userId: number,
  createdAtIso: string
): Promise<AccountStatsDTO> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [allTx, recentTx] = await Promise.all([
    prisma.walletTransaction.findMany({
      where: { userId },
      select: { type: true, amount: true, createdAt: true },
    }),
    prisma.walletTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  let totalDeposited = 0;
  let depositCount = 0;
  let totalSpent = 0;
  let purchaseCount = 0;
  let totalRefunded = 0;
  let refundCount = 0;
  let last30DaysDeposit = 0;
  let last30DaysSpent = 0;

  for (const tx of allTx) {
    const isRecent = tx.createdAt >= thirtyDaysAgo;
    if (tx.type === "DEPOSIT") {
      totalDeposited += tx.amount;
      depositCount++;
      if (isRecent) last30DaysDeposit += tx.amount;
    } else if (tx.type === "PURCHASE") {
      totalSpent += tx.amount;
      purchaseCount++;
      if (isRecent) last30DaysSpent += tx.amount;
    } else if (tx.type === "REFUND") {
      totalRefunded += tx.amount;
      refundCount++;
    }
  }

  const daysJoined = Math.max(
    1,
    Math.floor(
      (Date.now() - new Date(createdAtIso).getTime()) / (24 * 60 * 60 * 1000)
    ) + 1
  );

  return {
    tier: computeMemberTier(totalDeposited),
    totalDeposited,
    depositCount,
    totalSpent,
    purchaseCount,
    totalRefunded,
    refundCount,
    last30DaysDeposit,
    last30DaysSpent,
    daysJoined,
    transactions: recentTx.map((t) => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    })),
  };
}
