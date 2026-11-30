"use client";

import {
  ArrowRight,
  BadgeCheck,
  Clock,
  DollarSign,
  Edit3,
  Package,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { formatVnd } from "@/lib/format";
import type { BrandDTO, OrderDTO, ProductDTO, UserDTO } from "@/types/store";

interface AdminOverviewProps {
  orders: OrderDTO[];
  users: UserDTO[];
  brands: Array<BrandDTO & { categoryName: string }>;
  products: Array<ProductDTO & { brand: BrandDTO; categoryName: string }>;
  onGoOrders: () => void;
  onEditOrder: (order: OrderDTO) => void;
}

export function AdminOverview({
  orders,
  users,
  brands,
  products,
  onGoOrders,
  onEditOrder,
}: AdminOverviewProps) {
  const completedRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.price, 0);
  const pendingOrders = orders.filter((o) => o.status === "PENDING");
  const totalUserBalance = users.reduce((sum, u) => sum + u.balance, 0);
  const verifiedUsers = users.filter((u) => u.isVerified).length;
  const activeProducts = products.filter(
    (p) => p.isVisible && p.stockStatus !== "OUT_OF_STOCK"
  ).length;

  // Group order revenue by brand
  const brandRevenueMap = new Map<string, { count: number; total: number }>();
  for (const o of orders) {
    if (o.status === "CANCELLED") continue;
    const prev = brandRevenueMap.get(o.brandName) ?? { count: 0, total: 0 };
    brandRevenueMap.set(o.brandName, {
      count: prev.count + 1,
      total: prev.total + o.price,
    });
  }
  const topBrands = Array.from(brandRevenueMap.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 6);
  const maxBrandTotal = topBrands[0]?.[1].total || 1;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Doanh thu đơn hàng
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {formatVnd(completedRevenue)}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Từ {orders.filter((o) => o.status !== "CANCELLED").length} đơn hợp
            lệ
          </p>
        </div>

        <button
          type="button"
          onClick={onGoOrders}
          className="cursor-pointer rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5 text-left transition hover:border-amber-500/40 hover:bg-[#0f192f]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Đơn chờ xử lý
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              {pendingOrders.length}
            </span>
            {pendingOrders.length > 0 && (
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                Cần giao
              </span>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-blue-400">
            <span>Mở hàng đợi đơn</span>
            <ArrowRight className="h-3 w-3" />
          </p>
        </button>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Thành viên & Ví khách
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              {users.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-sky-400">
              <BadgeCheck className="h-3.5 w-3.5" />
              {verifiedUsers} tick xanh
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
            <Wallet className="h-3.5 w-3.5 text-emerald-400" />
            Tổng ví: {formatVnd(totalUserBalance)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Kho dịch vụ AI
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            {activeProducts} / {products.length}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Gói đang mở bán trên {brands.length} hãng
          </p>
        </div>
      </section>

      {/* Main Split: Pending Orders Queue + Brand Revenue Breakdown */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
        {/* Pending Queue */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold text-white">
                Đơn hàng chờ giao ({pendingOrders.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={onGoOrders}
              className="cursor-pointer text-xs font-semibold text-blue-400 hover:underline"
            >
              Xem tất cả đơn
            </button>
          </div>

          {pendingOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Tuyệt vời! Hiện không có đơn nào đang chờ giao.
            </div>
          ) : (
            <div className="mt-3.5 space-y-2.5">
              {pendingOrders.slice(0, 6).map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070d1a] p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-300">
                        {o.orderCode}
                      </span>
                      <span className="text-xs text-slate-400">
                        @{o.username}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-semibold text-white">
                      {o.brandName} — {o.productName}
                    </p>
                    {o.userNote && (
                      <p className="mt-0.5 truncate text-[11px] text-amber-300">
                        Ghi chú: {o.userNote}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-400">
                      {formatVnd(o.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditOrder(o)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Giao acc
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Brand Breakdown */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
          <div className="border-b border-slate-800/80 pb-3.5">
            <h2 className="text-sm font-bold text-white">
              Doanh thu theo hãng
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Thống kê các hãng có đơn thanh toán
            </p>
          </div>

          {topBrands.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Chưa có dữ liệu đơn hàng để thống kê.
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {topBrands.map(([brandName, stat]) => {
                const pct = Math.max(
                  8,
                  Math.round((stat.total / maxBrandTotal) * 100)
                );
                return (
                  <div key={brandName} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">
                        {brandName}{" "}
                        <span className="text-slate-500">({stat.count} đơn)</span>
                      </span>
                      <span className="font-bold text-emerald-400">
                        {formatVnd(stat.total)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
