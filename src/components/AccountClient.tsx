"use client";

import { useState } from "react";
import {
  ArrowDownCircle,
  BadgeCheck,
  Calendar,
  Clock,
  CreditCard,
  RotateCcw,
  Trophy,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { UserAvatar, VerifiedBadge } from "@/components/UserAvatar";
import { formatVnd } from "@/lib/format";
import type {
  AccountStatsDTO,
  CategoryDTO,
  SessionUser,
  ShopConfigDTO,
} from "@/types/store";

interface AccountClientProps {
  config: ShopConfigDTO;
  categories: CategoryDTO[];
  user: SessionUser;
  stats: AccountStatsDTO;
}

export function AccountClient({
  config,
  categories,
  user,
  stats,
}: AccountClientProps) {
  const [depositOpen, setDepositOpen] = useState(false);

  const txTypeLabel = (type: string) => {
    switch (type) {
      case "DEPOSIT":
        return { text: "Nạp tiền", cls: "bg-emerald-500/15 text-emerald-400" };
      case "PURCHASE":
        return { text: "Thanh toán", cls: "bg-amber-500/15 text-amber-300" };
      case "REFUND":
        return { text: "Hoàn tiền", cls: "bg-sky-500/15 text-sky-400" };
      default:
        return { text: "Điều chỉnh", cls: "bg-slate-800 text-slate-300" };
    }
  };

  return (
    <AppShell
      config={config}
      categories={categories}
      currentUser={user}
      pageTitle="Thông tin tài khoản"
      depositOpen={depositOpen}
      setDepositOpen={setDepositOpen}
    >
      <div className="mx-auto max-w-6xl space-y-5 text-slate-100">
        {/* Top Row: Member Rank Card + 3 Info Cards */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex items-center gap-3">
              <UserAvatar
                username={user.username}
                fullName={user.fullName}
                avatar={user.avatar}
                size="lg"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-base font-bold text-white">
                  <span className="truncate">{user.username}</span>
                  {user.isVerified && <VerifiedBadge className="h-4 w-4" />}
                </div>
                <div className="truncate text-xs text-slate-400">
                  {user.email}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-[#070d1a] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-white">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  Hạng {stats.tier.currentTier}
                </span>
                <span className="text-slate-400">
                  {stats.tier.nextTier
                    ? `Kế tiếp: ${stats.tier.nextTier}`
                    : "Hạng cao nhất"}
                </span>
              </div>

              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
                  style={{ width: `${stats.tier.progressPercent}%` }}
                />
              </div>

              <p className="mt-2 text-[11px] text-slate-400">
                {stats.tier.nextTier
                  ? `Nạp thêm ${formatVnd(stats.tier.remainingToNext)} để lên ${stats.tier.nextTier}`
                  : "Bạn đã đạt hạng thành viên cao nhất!"}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Thành viên từ</span>
            </div>
            <div>
              <div className="text-lg font-extrabold text-white">
                {new Date(user.createdAt).toLocaleDateString("vi-VN")}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                {stats.daysJoined} ngày đồng hành
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock className="h-4 w-4 text-slate-400" />
              <span>Đăng nhập gần nhất</span>
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                {user.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleString("vi-VN")
                  : "Phiên hiện tại"}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <BadgeCheck className="h-4 w-4 text-sky-400" />
              <span>Tick xanh</span>
            </div>
            <div>
              <div
                className={`text-base font-extrabold ${
                  user.isVerified ? "text-sky-400" : "text-slate-200"
                }`}
              >
                {user.isVerified ? "Đã kích hoạt" : "Chưa kích hoạt"}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                {user.isVerified
                  ? "Tài khoản uy tín đã xác minh"
                  : "Liên hệ Admin để kích hoạt"}
              </div>
            </div>
          </div>
        </section>

        {/* Middle Row: 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Số dư hiện tại</div>
              <div className="text-xl font-extrabold text-white">
                {formatVnd(user.balance)}
              </div>
              <div className="text-[11px] text-slate-500">Ví chính</div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <ArrowDownCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Tổng nạp</div>
              <div className="text-xl font-extrabold text-white">
                {formatVnd(stats.totalDeposited)}
              </div>
              <div className="text-[11px] text-slate-500">
                {stats.depositCount} lần nạp thành công
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Tổng chi tiêu</div>
              <div className="text-xl font-extrabold text-white">
                {formatVnd(stats.totalSpent)}
              </div>
              <div className="text-[11px] text-slate-500">
                {stats.purchaseCount} lần thanh toán
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Đã được hoàn</div>
              <div className="text-xl font-extrabold text-white">
                {formatVnd(stats.totalRefunded)}
              </div>
              <div className="text-[11px] text-slate-500">
                Từ đơn lỗi hoặc bị hủy
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Section: 30-day Summary & Transaction History */}
        <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white">
                Nạp và chi tiêu 30 ngày qua
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Nạp {formatVnd(stats.last30DaysDeposit)} • Chi{" "}
                {formatVnd(stats.last30DaysSpent)}
              </p>
            </div>
            <button
              onClick={() => setDepositOpen(true)}
              className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              + Nạp tiền
            </button>
          </div>

          {stats.transactions.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-800 bg-[#070d1a] py-12 text-center">
              <p className="text-xs text-slate-400">
                Chưa có giao dịch nào trong 30 ngày qua.
              </p>
              <button
                onClick={() => setDepositOpen(true)}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Wallet className="h-4 w-4" />
                Nạp tiền
              </button>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Loại</th>
                    <th className="py-2.5 pr-4">Mô tả</th>
                    <th className="py-2.5 pr-4">Số tiền</th>
                    <th className="py-2.5 pr-4">Số dư sau GD</th>
                    <th className="py-2.5 text-right">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {stats.transactions.map((tx) => {
                    const badge = txTypeLabel(tx.type);
                    const isPlus =
                      tx.type === "DEPOSIT" || tx.type === "REFUND";
                    return (
                      <tr key={tx.id} className="hover:bg-slate-900/40">
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.text}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-slate-200">
                          {tx.description}
                        </td>
                        <td
                          className={`py-3 pr-4 font-bold ${
                            isPlus ? "text-emerald-400" : "text-amber-300"
                          }`}
                        >
                          {isPlus ? "+" : "-"}
                          {formatVnd(tx.amount)}
                        </td>
                        <td className="py-3 pr-4 text-slate-300">
                          {formatVnd(tx.balanceAfter)}
                        </td>
                        <td className="py-3 text-right text-slate-400">
                          {new Date(tx.createdAt).toLocaleString("vi-VN")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
