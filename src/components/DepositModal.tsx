"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Send, Wallet, X } from "lucide-react";
import { formatVnd } from "@/lib/format";
import type { SessionUser, ShopConfigDTO } from "@/types/store";

interface DepositModalProps {
  open: boolean;
  onClose: () => void;
  config: ShopConfigDTO;
  user: SessionUser | null;
  balance: number;
}

export function DepositModal({
  open,
  onClose,
  config,
  user,
  balance,
}: DepositModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open || !user) return null;

  const transferSyntax = `NAP ${user.username}`;

  async function copySyntax() {
    try {
      await navigator.clipboard.writeText(transferSyntax);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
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
              <Wallet className="h-3.5 w-3.5" />
              Nạp tiền vào ví
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              Số dư hiện tại:{" "}
              <span className="text-emerald-400">{formatVnd(balance)}</span>
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#070d1a] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Nội dung chuyển khoản</span>
            <button
              onClick={copySyntax}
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
          <div className="mt-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 font-mono text-sm font-bold text-blue-300 select-all">
            {transferSyntax}
          </div>

          <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-slate-300">
            {config.depositNote ||
              "Chuyển khoản xong vui lòng nhắn Admin qua Zalo / Telegram kèm ảnh bill để được cộng số dư vào ví ngay."}
          </p>
        </div>

        <div className="mt-4 space-y-2">
          {config.zaloUrl && (
            <a
              href={config.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-between rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Gửi bill nạp qua Zalo
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {config.telegramUrl && (
            <a
              href={config.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-between rounded-xl bg-sky-600/90 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              <span className="inline-flex items-center gap-2">
                <Send className="h-4 w-4" />
                Gửi bill nạp qua Telegram
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {!config.zaloUrl && !config.telegramUrl && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              Admin có thể cập nhật số tài khoản ngân hàng & link Zalo/Telegram
              trong trang <strong>/admin</strong> (tab Thông tin Shop).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
