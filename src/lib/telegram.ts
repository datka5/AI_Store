import { formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function resolveTelegramCreds(override?: {
  token?: string;
  chatId?: string;
}): Promise<{ token: string; chatId: string }> {
  if (override?.token && override?.chatId) {
    return { token: override.token.trim(), chatId: override.chatId.trim() };
  }

  const cfg = await prisma.shopConfig.findUnique({
    where: { id: 1 },
    select: { telegramBotToken: true, telegramChatId: true },
  });

  const token =
    override?.token?.trim() ||
    cfg?.telegramBotToken?.trim() ||
    process.env.TELEGRAM_BOT_TOKEN?.trim() ||
    "";
  const chatId =
    override?.chatId?.trim() ||
    cfg?.telegramChatId?.trim() ||
    process.env.TELEGRAM_CHAT_ID?.trim() ||
    "";

  return { token, chatId };
}

export async function sendTelegramMessage(
  htmlText: string,
  override?: { token?: string; chatId?: string }
): Promise<{ ok: boolean; error?: string }> {
  const { token, chatId } = await resolveTelegramCreds(override);
  if (!token || !chatId) {
    return { ok: false, error: "Chưa cấu hình Bot Token hoặc Chat ID" };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: htmlText,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(5000),
      }
    );

    const json = (await res.json()) as { ok?: boolean; description?: string };
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        error: json.description || `Telegram API HTTP ${res.status}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi kết nối Telegram",
    };
  }
}

export async function notifyNewOrderTelegram(order: {
  orderCode: string;
  username: string;
  userEmail: string;
  brandName: string;
  productName: string;
  price: number;
  userNote?: string;
}) {
  const lines = [
    `🛒 <b>ĐƠN HÀNG MỚI — AI Store</b>`,
    ``,
    `• <b>Mã đơn:</b> <code>${escapeHtml(order.orderCode)}</code>`,
    `• <b>Khách hàng:</b> @${escapeHtml(order.username)} (${escapeHtml(order.userEmail)})`,
    `• <b>Dịch vụ:</b> ${escapeHtml(order.brandName)} — ${escapeHtml(order.productName)}`,
    `• <b>Thanh toán:</b> <b>${escapeHtml(formatVnd(order.price))}</b> (Ví)`,
    order.userNote
      ? `• <b>Ghi chú khách:</b> ${escapeHtml(order.userNote)}`
      : null,
    `• <b>Trạng thái:</b> Chờ giao trong /admin`,
  ].filter(Boolean);

  const res = await sendTelegramMessage(lines.join("\n"));
  if (!res.ok && res.error !== "Chưa cấu hình Bot Token hoặc Chat ID") {
    console.warn("Telegram order notification failed:", res.error);
  }
}

export async function notifyDepositRequestTelegram(deposit: {
  depositCode: string;
  username: string;
  userEmail: string;
  amount: number;
  bankLabel?: string;
  autoApproved?: boolean;
  source?: string;
}) {
  const lines = [
    deposit.autoApproved
      ? `✅ <b>NẠP TIỀN TỰ ĐỘNG THÀNH CÔNG</b>`
      : `💳 <b>YÊU CẦU NẠP VÍ MỚI — AI Store</b>`,
    ``,
    `• <b>Mã nạp:</b> <code>${escapeHtml(deposit.depositCode)}</code>`,
    `• <b>Khách hàng:</b> @${escapeHtml(deposit.username)} (${escapeHtml(deposit.userEmail)})`,
    `• <b>Số tiền:</b> <b>${escapeHtml(formatVnd(deposit.amount))}</b>`,
    deposit.bankLabel ? `• <b>Ngân hàng:</b> ${escapeHtml(deposit.bankLabel)}` : null,
    deposit.autoApproved
      ? `• <b>Nguồn:</b> ${escapeHtml(deposit.source || "Webhook")} (Đã cộng số dư ví)`
      : `• <b>Trạng thái:</b> Khách báo đã chuyển khoản — Duyệt trong <code>/admin</code>`,
  ].filter(Boolean);

  const res = await sendTelegramMessage(lines.join("\n"));
  if (!res.ok && res.error !== "Chưa cấu hình Bot Token hoặc Chat ID") {
    console.warn("Telegram deposit notification failed:", res.error);
  }
}
