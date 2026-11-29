"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Phone,
  Send,
  X,
} from "lucide-react";
import { formatVnd } from "@/lib/format";
import type { BrandDTO, ProductDTO, ShopConfigDTO } from "@/types/store";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  config: ShopConfigDTO;
  selected?: { product: ProductDTO; brand: BrandDTO } | null;
}

export function ContactModal({
  open,
  onClose,
  config,
  selected,
}: ContactModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const orderText = selected
    ? `[${config.storeName}] Mình muốn đặt gói: ${selected.brand.name} - ${selected.product.name} (${formatVnd(selected.product.price)})`
    : `[${config.storeName}] Mình cần tư vấn dịch vụ`;

  const hasAnyLink = Boolean(
    config.zaloUrl || config.telegramUrl || config.facebookUrl || config.phone
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(orderText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div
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
              <MessageCircle className="h-3.5 w-3.5" />
              Liên hệ đặt hàng
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              {selected ? selected.product.name : `Hỗ trợ ${config.storeName}`}
            </h3>
            {selected && (
              <p className="mt-1 text-sm text-slate-400">
                Hãng:{" "}
                <span className="font-medium text-slate-200">
                  {selected.brand.name}
                </span>{" "}
                • Giá:{" "}
                <span className="font-semibold text-emerald-400">
                  {formatVnd(selected.product.price)}
                </span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#070d1a] p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>Nội dung tin nhắn mẫu</span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Đã copy
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
          <p className="mt-2 select-all text-sm leading-relaxed text-slate-200">
            {orderText}
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          {config.zaloUrl && (
            <a
              href={config.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-between rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              <span>Nhắn tin qua Zalo</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {config.telegramUrl && (
            <a
              href={config.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-between rounded-xl bg-sky-600/90 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-500"
            >
              <span className="inline-flex items-center gap-2">
                <Send className="h-4 w-4" />
                Nhắn tin qua Telegram
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {config.facebookUrl && (
            <a
              href={config.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <span>Nhắn tin qua Facebook</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {config.phone && (
            <a
              href={`tel:${config.phone}`}
              className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-400" />
                Gọi / Zalo: {config.phone}
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}

          {!hasAnyLink && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
              Chủ shop chưa gắn link liên hệ (Zalo / Telegram / Facebook). Bạn
              có thể copy nội dung tin nhắn phía trên hoặc cập nhật link trong
              trang <strong>/admin</strong>.
            </div>
          )}
        </div>

        {config.supportNote && (
          <p className="mt-4 text-center text-xs text-slate-400">
            {config.supportNote}
          </p>
        )}
      </div>
    </div>
  );
}
