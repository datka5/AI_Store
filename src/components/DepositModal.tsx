"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  QrCode,
  RefreshCw,
  Send,
  Wallet,
  X,
} from "lucide-react";
import { formatVnd } from "@/lib/format";
import { buildVietQrUrl, getBankLabel } from "@/lib/vietqr";
import type {
  DepositRequestDTO,
  SessionUser,
  ShopConfigDTO,
} from "@/types/store";

interface DepositModalProps {
  open: boolean;
  onClose: () => void;
  config: ShopConfigDTO;
  user: SessionUser | null;
  balance: number;
}

const PRESET_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

export function DepositModal({
  open,
  onClose,
  config,
  user,
  balance,
}: DepositModalProps) {
  const router = useRouter();
  const [amount, setAmount] = useState<number>(100000);
  const [creating, setCreating] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [notifiedIds, setNotifiedIds] = useState<Record<number, boolean>>({});
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [deposits, setDeposits] = useState<DepositRequestDTO[]>([]);
  const [activeDeposit, setActiveDeposit] = useState<DepositRequestDTO | null>(
    null
  );
  const [liveBalance, setLiveBalance] = useState<number>(balance);

  useEffect(() => {
    setLiveBalance(balance);
  }, [balance]);

  const fetchDeposits = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/deposits");
      if (!res.ok) return;
      const data = (await res.json()) as {
        deposits?: DepositRequestDTO[];
        balance?: number;
      };
      if (Array.isArray(data.deposits)) {
        setDeposits(data.deposits);
        setActiveDeposit((cur) => {
          if (!cur) return null;
          const updated = data.deposits?.find((d) => d.id === cur.id);
          return updated ?? cur;
        });
      }
      if (typeof data.balance === "number") {
        setLiveBalance((prev) => {
          if (data.balance !== undefined && data.balance !== prev) {
            router.refresh();
          }
          return data.balance ?? prev;
        });
      }
    } catch {
      // ignore polling error
    }
  }, [user, router]);

  useEffect(() => {
    if (!open || !user) return;
    setError("");
    void fetchDeposits();
  }, [open, user, fetchDeposits]);

  // Poll every 5s while waiting on a PENDING QR so Webhook/Admin approval shows automatically
  useEffect(() => {
    if (!open || !user || activeDeposit?.status !== "PENDING") return;
    const timer = setInterval(() => {
      void fetchDeposits();
    }, 5000);
    return () => clearInterval(timer);
  }, [open, user, activeDeposit?.status, fetchDeposits]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !user) return null;

  const hasBankConfig = Boolean(config.bankAccount?.trim());
  const qrUrl =
    activeDeposit && hasBankConfig
      ? buildVietQrUrl({
          bankCode: config.bankCode || "MB",
          bankAccount: config.bankAccount,
          bankAccountName: config.bankAccountName || "",
          amount: activeDeposit.amount,
          description: activeDeposit.depositCode,
        })
      : "";

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // ignore
    }
  }

  async function handleCreateDeposit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const rounded = Math.round(amount);
    if (!Number.isFinite(rounded) || rounded < 10000 || rounded > 50000000) {
      setError("Số tiền nạp phải từ 10.000 đ đến 50.000.000 đ.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: rounded }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo lệnh nạp");
        return;
      }
      setActiveDeposit(data.deposit);
      setDeposits((prev) => [data.deposit, ...prev]);
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setCreating(false);
    }
  }

  async function handleNotifyTransfer() {
    if (!activeDeposit) return;
    setNotifying(true);
    setError("");
    try {
      const res = await fetch(`/api/deposits/${activeDeposit.id}`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể gửi thông báo");
        return;
      }
      setNotifiedIds((prev) => ({ ...prev, [activeDeposit.id]: true }));
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setNotifying(false);
    }
  }

  function renderStatusBadge(status: string) {
    if (status === "APPROVED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          Đã cộng
        </span>
      );
    }
    if (status === "CANCELLED") {
      return (
        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
          Đã hủy
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
        <Clock className="h-3 w-3" />
        Chờ duyệt
      </span>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0b1324] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-400">
              <Wallet className="h-3.5 w-3.5" />
              Nạp tiền vào ví (VietQR)
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              Số dư hiện tại:{" "}
              <span className="text-emerald-400">{formatVnd(liveBalance)}</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng cửa sổ nạp tiền"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step 1: Create QR or Active QR */}
        {!activeDeposit ? (
          <form onSubmit={handleCreateDeposit} className="mt-4 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#070d1a] p-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-300">
                Chọn nhanh số tiền muốn nạp
              </label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`cursor-pointer rounded-xl border py-2 text-xs font-bold transition ${
                      amount === preset
                        ? "border-blue-500 bg-blue-600/20 text-blue-200"
                        : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {(preset / 1000).toLocaleString("vi-VN")}k
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">
                  Hoặc nhập số tiền tùy chọn (VNĐ)
                </label>
                <input
                  type="number"
                  min={10000}
                  max={50000000}
                  step={1000}
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 text-sm font-bold text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={creating}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang tạo mã QR...
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4" />
                  Tạo mã QR nạp {formatVnd(Number.isFinite(amount) ? amount : 0)}
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="mt-4 space-y-3.5">
            {activeDeposit.status === "APPROVED" ? (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h4 className="mt-2 text-base font-extrabold text-white">
                  Nạp tiền thành công!
                </h4>
                <p className="mt-1 text-xs text-slate-300">
                  Lệnh <strong className="text-emerald-300">{activeDeposit.depositCode}</strong>{" "}
                  (+{formatVnd(activeDeposit.amount)}) đã được cộng vào ví của bạn.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveDeposit(null)}
                  className="mt-4 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Tạo lệnh nạp khác
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#070d1a] p-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-300">
                      {activeDeposit.depositCode}
                    </span>
                    {renderStatusBadge(activeDeposit.status)}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void fetchDeposits()}
                      title="Kiểm tra lại trạng thái"
                      className="cursor-pointer rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                    >
                      <RefreshCw className="inline h-3 w-3 mr-1" />
                      Kiểm tra
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDeposit(null)}
                      className="cursor-pointer text-[11px] font-semibold text-blue-400 hover:underline"
                    >
                      Đổi số tiền
                    </button>
                  </div>
                </div>

                {hasBankConfig && qrUrl ? (
                  <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-[180px_1fr] sm:items-center">
                    <div className="mx-auto w-[180px] overflow-hidden rounded-xl bg-white p-2 shadow-md">
                      <img
                        src={qrUrl}
                        alt={`VietQR ${activeDeposit.depositCode}`}
                        className="h-auto w-full object-contain"
                      />
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-400">Ngân hàng:</span>
                        <div className="font-bold text-white">
                          {getBankLabel(config.bankCode)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0b1324] px-2.5 py-2">
                        <div>
                          <div className="text-[10px] text-slate-400">Số tài khoản</div>
                          <div className="font-mono font-bold text-white">
                            {config.bankAccount}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText("acc", config.bankAccount)}
                          className="cursor-pointer rounded-md bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
                        >
                          {copiedKey === "acc" ? "Đã copy" : "Copy"}
                        </button>
                      </div>
                      {config.bankAccountName && (
                        <div>
                          <span className="text-slate-400">Chủ tài khoản:</span>
                          <div className="font-bold text-white">
                            {config.bankAccountName}
                          </div>
                        </div>
                      )}
                      <div>
                        <span className="text-slate-400">Số tiền chính xác:</span>
                        <div className="text-sm font-extrabold text-emerald-400">
                          {formatVnd(activeDeposit.amount)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-2">
                        <div>
                          <div className="text-[10px] text-blue-300">
                            Nội dung chuyển khoản (Bắt buộc)
                          </div>
                          <div className="font-mono text-sm font-extrabold text-blue-200">
                            {activeDeposit.depositCode}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText("code", activeDeposit.depositCode)}
                          className="cursor-pointer rounded-md bg-blue-600/30 px-2 py-1 text-[11px] font-semibold text-blue-100 hover:bg-blue-600/50"
                        >
                          {copiedKey === "code" ? (
                            <Check className="inline h-3.5 w-3.5 text-emerald-300" />
                          ) : (
                            <Copy className="inline h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2">
                      <span className="font-mono text-sm font-bold text-blue-200">
                        {activeDeposit.depositCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText("code", activeDeposit.depositCode)}
                        className="cursor-pointer rounded-md bg-slate-800 px-2 py-1 text-[11px] text-slate-200"
                      >
                        {copiedKey === "code" ? "Đã copy" : "Copy mã"}
                      </button>
                    </div>
                    <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
                      Admin chưa nhập Số tài khoản ngân hàng trong <strong>/admin</strong>.
                      {config.depositNote ? ` ${config.depositNote}` : ""}
                    </p>
                  </div>
                )}

                {error && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="mt-4">
                  {notifiedIds[activeDeposit.id] ? (
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Đã báo Telegram Admin! Đang tự động kiểm tra số dư...
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNotifyTransfer}
                      disabled={notifying}
                      className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                    >
                      {notifying ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang gửi báo Admin...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Tôi đã chuyển khoản • Báo Admin duyệt
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recent Deposit History */}
        {deposits.length > 0 && (
          <div className="mt-4 border-t border-slate-800/80 pt-3.5">
            <div className="mb-2 text-xs font-bold text-slate-300">
              Lịch sử lệnh nạp gần đây
            </div>
            <div className="space-y-1.5">
              {deposits.slice(0, 3).map((d) => (
                <div
                  key={d.id}
                  onClick={() => {
                    if (d.status === "PENDING") setActiveDeposit(d);
                  }}
                  className={`flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#070d1a] px-3 py-2 text-xs ${
                    d.status === "PENDING" ? "cursor-pointer hover:border-slate-700" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-300">
                      {d.depositCode}
                    </span>
                    {renderStatusBadge(d.status)}
                  </div>
                  <span className="font-bold text-white">
                    {formatVnd(d.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Contact Links */}
        {(config.zaloUrl || config.telegramUrl) && (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {config.zaloUrl && (
              <a
                href={config.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl bg-blue-600/85 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5" />
                  Hỗ trợ Zalo
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {config.telegramUrl && (
              <a
                href={config.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl bg-sky-600/85 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Send className="h-3.5 w-3.5" />
                  Hỗ trợ Telegram
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
