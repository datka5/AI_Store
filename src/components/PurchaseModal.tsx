"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  MessageCircle,
  Wallet,
  X,
} from "lucide-react";
import { formatVnd } from "@/lib/format";
import type { BrandDTO, OrderDTO, ProductDTO, SessionUser } from "@/types/store";

interface PurchaseModalProps {
  open: boolean;
  onClose: () => void;
  selected: { product: ProductDTO; brand: BrandDTO } | null;
  user: SessionUser | null;
  balance: number;
  onOpenDeposit: () => void;
  onOpenContact: () => void;
  onPurchased: (order: OrderDTO, newBalance: number) => void;
}

export function PurchaseModal({
  open,
  onClose,
  selected,
  user,
  balance,
  onOpenDeposit,
  onOpenContact,
  onPurchased,
}: PurchaseModalProps) {
  const [userNote, setUserNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState<OrderDTO | null>(null);

  if (!open || !selected) return null;

  const { product, brand } = selected;
  const enoughBalance = user ? balance >= product.price : false;
  const remaining = balance - product.price;

  async function handleConfirmBuy() {
    if (!user) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, userNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Thanh toán thất bại");
        return;
      }
      setSuccessOrder(data.order);
      setUserNote("");
      onPurchased(data.order, data.balance);
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setError("");
    setSuccessOrder(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-700/70 bg-[#0b1324] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-400">
              <Wallet className="h-3.5 w-3.5" />
              {successOrder ? "Đặt hàng thành công" : "Xác nhận thanh toán"}
            </span>
            <h3 className="mt-2 text-base font-bold text-white">
              {product.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Hãng: <span className="text-slate-200">{brand.name}</span>
              {product.warranty ? ` • ${product.warranty}` : ""}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {successOrder ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Mã đơn: {successOrder.orderCode}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {successOrder.deliveryInfo}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Đóng & Xem ở mục Đơn hàng
            </button>
          </div>
        ) : !user ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Giá gói:</span>
                <span className="font-bold text-emerald-400">
                  {formatVnd(product.price)}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Đăng nhập để thanh toán trực tiếp bằng số dư ví và lưu lịch sử
                đơn hàng tự động, hoặc liên hệ trực tiếp với shop.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <LogIn className="h-3.5 w-3.5" />
                Đăng nhập mua
              </Link>
              <button
                onClick={() => {
                  handleClose();
                  onOpenContact();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Liên hệ shop
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3.5">
            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#070d1a] p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Giá gói dịch vụ</span>
                <span className="font-bold text-white">
                  {formatVnd(product.price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Số dư ví hiện tại</span>
                <span className="font-bold text-emerald-400">
                  {formatVnd(balance)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-400">Số dư sau thanh toán</span>
                <span
                  className={`font-bold ${
                    enoughBalance ? "text-blue-300" : "text-rose-400"
                  }`}
                >
                  {enoughBalance
                    ? formatVnd(remaining)
                    : `Thiếu ${formatVnd(Math.abs(remaining))}`}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Ghi chú đơn hàng (tùy chọn)
              </label>
              <input
                type="text"
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                placeholder="VD: Email cần nâng cấp hoặc yêu cầu riêng..."
                className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {enoughBalance ? (
              <button
                onClick={handleConfirmBuy}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang thanh toán...
                  </>
                ) : (
                  <>
                    <Wallet className="h-4 w-4" />
                    Thanh toán {formatVnd(product.price)} bằng ví
                  </>
                )}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    handleClose();
                    onOpenDeposit();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  + Nạp thêm tiền
                </button>
                <button
                  onClick={() => {
                    handleClose();
                    onOpenContact();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Liên hệ shop
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
