"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Link2,
  Loader2,
  LogIn,
  MessageCircle,
  Send,
  Wallet,
  X,
} from "lucide-react";
import { parseProductMeta } from "@/components/CategoryViews";
import { formatVnd } from "@/lib/format";
import type {
  BrandDTO,
  OrderDTO,
  ProductDTO,
  SessionUser,
  TikTokChannelMeta,
} from "@/types/store";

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
  const [targetLink, setTargetLink] = useState("");
  const [quantity, setQuantity] = useState<number>(1000);
  const [userNote, setUserNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState<OrderDTO | null>(null);

  useEffect(() => {
    if (!open || !selected) return;
    const minQ = Math.max(1, selected.product.minQty || 100);
    setQuantity(
      selected.product.pricingMode === "PER_1K"
        ? Math.max(minQ, Math.min(1000, selected.product.maxQty || 100000))
        : 1
    );
    setTargetLink("");
    setUserNote("");
    setError("");
    setSuccessOrder(null);
  }, [open, selected]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !selected) return null;

  const { product, brand } = selected;
  const isPer1k = product.pricingMode === "PER_1K";
  const isContactRequest =
    (product.pricingMode === "CONTACT" || product.stockStatus === "CONTACT") &&
    product.price === 0;
  const minQty = Math.max(1, product.minQty || 100);
  const maxQty = Math.max(minQty, product.maxQty || 100000);
  const clampedQty = Number.isFinite(quantity) ? Math.max(0, Math.round(quantity)) : 0;

  const totalPrice = isPer1k
    ? Math.max(1, Math.round((clampedQty / 1000) * product.price))
    : isContactRequest
    ? 0
    : product.price;

  const enoughBalance = user ? balance >= totalPrice : false;
  const remaining = balance - totalPrice;
  const channelMeta = parseProductMeta<TikTokChannelMeta>(product.metadata);

  async function handleConfirmBuy() {
    if (!user) return;
    setError("");

    if (isPer1k) {
      if (!targetLink.trim()) {
        setError("Vui lòng nhập Link bài viết, video hoặc ID tài khoản cần tăng.");
        return;
      }
      if (clampedQty < minQty || clampedQty > maxQty) {
        setError(
          `Số lượng phải nằm trong khoảng ${minQty.toLocaleString("vi-VN")} – ${maxQty.toLocaleString("vi-VN")}.`
        );
        return;
      }
    } else if (isContactRequest && !targetLink.trim() && !userNote.trim()) {
      setError("Vui lòng nhập Link/tài khoản hoặc mô tả yêu cầu để Admin hỗ trợ.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity: isPer1k ? clampedQty : 1,
          targetLink: targetLink.trim(),
          userNote: userNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Thanh toán thất bại");
        return;
      }
      setSuccessOrder(data.order);
      onPurchased(data.order, data.balance);
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }

  const presetQuantities = [100, 500, 1000, 5000, 10000].filter(
    (q) => q >= minQty && q <= maxQty
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-700/70 bg-[#0b1324] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-400">
              <Wallet className="h-3.5 w-3.5" />
              {successOrder
                ? "Đặt hàng thành công"
                : isContactRequest
                ? "Gửi yêu cầu xử lý"
                : "Xác nhận thanh toán"}
            </span>
            <h3 className="mt-2 text-base font-bold text-white">
              {product.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Nền tảng / Hãng: <span className="text-slate-200">{brand.name}</span>
              {product.warranty ? ` • ${product.warranty}` : ""}
            </p>
            {channelMeta.followers !== undefined && (
              <p className="mt-1 text-[11px] text-sky-300">
                {channelMeta.handle} •{" "}
                {channelMeta.followers.toLocaleString("vi-VN")} Follow • Shop:{" "}
                {channelMeta.shopStatus || "Không có"} • LIVE:{" "}
                {channelMeta.liveStatus || "Bình thường"}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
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
              {successOrder.userNote && (
                <p className="mt-2 rounded-lg bg-slate-900/70 px-2.5 py-1.5 text-[11px] text-slate-300">
                  Thông tin gửi Admin: {successOrder.userNote}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Đóng & Xem ở mục Đơn hàng
            </button>
          </div>
        ) : !user ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  {isPer1k ? "Đơn giá / 1.000:" : "Chi phí:"}
                </span>
                <span className="font-bold text-emerald-400">
                  {isContactRequest ? "Báo giá theo ca" : formatVnd(product.price)}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Đăng nhập để đặt đơn trực tiếp bằng ví & nhận phản hồi qua hệ
                thống, hoặc liên hệ trực tiếp với shop.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <LogIn className="h-3.5 w-3.5" />
                Đăng nhập
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContact();
                }}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Liên hệ shop
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3.5">
            {(isPer1k || isContactRequest) && (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Link2 className="h-3.5 w-3.5 text-blue-400" />
                  {isPer1k
                    ? "Link bài viết / Video / ID tài khoản *"
                    : "Link tài khoản / Fanpage / Kênh cần xử lý *"}
                </label>
                <input
                  type="text"
                  value={targetLink}
                  onChange={(e) => setTargetLink(e.target.value)}
                  placeholder="https://... hoặc UID / Username"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                />
              </div>
            )}

            {isPer1k && (
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-slate-300">
                    Số lượng *
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Min {minQty.toLocaleString("vi-VN")} – Max{" "}
                    {maxQty.toLocaleString("vi-VN")}
                  </span>
                </div>
                <input
                  type="number"
                  min={minQty}
                  max={maxQty}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs font-bold text-white outline-none focus:border-blue-500"
                />
                {presetQuantities.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {presetQuantities.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuantity(q)}
                        className={`cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                          clampedQty === q
                            ? "border-blue-500 bg-blue-600/20 text-blue-300"
                            : "border-slate-800 bg-[#070d1a] text-slate-400 hover:text-white"
                        }`}
                      >
                        {q.toLocaleString("vi-VN")}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!isContactRequest ? (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-[#070d1a] p-3.5 text-xs">
                {isPer1k && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Đơn giá / 1K</span>
                    <span className="font-semibold text-slate-200">
                      {formatVnd(product.price)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Tổng thanh toán</span>
                  <span className="font-bold text-white">
                    {formatVnd(totalPrice)}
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
            ) : (
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-[11px] leading-relaxed text-slate-300">
                Gửi yêu cầu xử lý miễn phí (0 đ). Thông tin sẽ được chuyển ngay
                về Telegram Admin để kiểm tra tình trạng & báo giá trực tiếp cho
                bạn.
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300">
                {isContactRequest
                  ? "Mô tả tình trạng & SĐT/Zalo liên hệ *"
                  : "Ghi chú đơn hàng (tùy chọn)"}
              </label>
              <input
                type="text"
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                placeholder={
                  isContactRequest
                    ? "VD: Acc bị khóa 180 ngày từ..., Zalo 09xx..."
                    : "VD: Yêu cầu riêng hoặc SĐT/Zalo liên hệ..."
                }
                className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {enoughBalance || isContactRequest ? (
              <button
                type="button"
                onClick={handleConfirmBuy}
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : isContactRequest ? (
                  <>
                    <Send className="h-4 w-4" />
                    Gửi yêu cầu xử lý ngay
                  </>
                ) : (
                  <>
                    <Wallet className="h-4 w-4" />
                    Thanh toán {formatVnd(totalPrice)} bằng ví
                  </>
                )}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDeposit();
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  + Nạp thêm tiền
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenContact();
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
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
