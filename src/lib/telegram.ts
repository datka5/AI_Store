import crypto from "crypto";
import { formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function resolveTelegramCreds(override?: {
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

export function deriveTelegramWebhookSecret(botToken: string): string {
  const appSecret = process.env.ADMIN_SECRET || "ai-store-secret-key-2026";
  return crypto
    .createHmac("sha256", appSecret)
    .update(`tg-webhook:${botToken.trim()}`)
    .digest("hex")
    .slice(0, 48);
}

async function callTelegramApi(
  method: string,
  payload: Record<string, unknown>,
  override?: { token?: string; chatId?: string }
): Promise<{ ok: boolean; error?: string; result?: unknown; chatId: string }> {
  const { token, chatId } = await resolveTelegramCreds(override);
  if (!token) {
    return { ok: false, error: "Chưa cấu hình Bot Token", chatId };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/${method}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(6000),
      }
    );

    const json = (await res.json()) as {
      ok?: boolean;
      description?: string;
      result?: unknown;
    };
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        error: json.description || `Telegram API HTTP ${res.status}`,
        chatId,
      };
    }

    return { ok: true, result: json.result, chatId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi kết nối Telegram",
      chatId,
    };
  }
}

export type TelegramInlineKeyboard = {
  inline_keyboard: Array<
    Array<{ text: string; callback_data: string }>
  >;
};

export async function sendTelegramMessage(
  htmlText: string,
  override?: { token?: string; chatId?: string },
  replyMarkup?: TelegramInlineKeyboard
): Promise<{ ok: boolean; error?: string }> {
  const { token, chatId } = await resolveTelegramCreds(override);
  if (!token || !chatId) {
    return { ok: false, error: "Chưa cấu hình Bot Token hoặc Chat ID" };
  }

  const res = await callTelegramApi(
    "sendMessage",
    {
      chat_id: chatId,
      text: htmlText,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    },
    { token, chatId }
  );

  return { ok: res.ok, error: res.error };
}

export async function answerTelegramCallback(
  callbackQueryId: string,
  text: string,
  showAlert = false,
  override?: { token?: string; chatId?: string }
) {
  return callTelegramApi(
    "answerCallbackQuery",
    {
      callback_query_id: callbackQueryId,
      text,
      show_alert: showAlert,
    },
    override
  );
}

export async function editTelegramMessage(
  chatId: string | number,
  messageId: number,
  htmlText: string,
  override?: { token?: string; chatId?: string }
) {
  return callTelegramApi(
    "editMessageText",
    {
      chat_id: chatId,
      message_id: messageId,
      text: htmlText,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: { inline_keyboard: [] },
    },
    override
  );
}

export async function setTelegramWebhook(
  webhookUrl: string,
  override?: { token?: string; chatId?: string }
) {
  const { token } = await resolveTelegramCreds(override);
  if (!token) {
    return { ok: false, error: "Chưa cấu hình Bot Token" };
  }
  const secretToken = deriveTelegramWebhookSecret(token);
  const res = await callTelegramApi(
    "setWebhook",
    {
      url: webhookUrl,
      secret_token: secretToken,
      allowed_updates: ["callback_query"],
    },
    { token }
  );
  return { ok: res.ok, error: res.error };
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
  depositId?: number;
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
      : `• <b>Trạng thái:</b> Khách báo đã chuyển khoản — Bấm nút bên dưới để duyệt ngay`,
  ].filter(Boolean);

  const replyMarkup: TelegramInlineKeyboard | undefined =
    !deposit.autoApproved && deposit.depositId
      ? {
          inline_keyboard: [
            [
              {
                text: `✅ Duyệt +${formatVnd(deposit.amount)}`,
                callback_data: `dep_approve:${deposit.depositId}`,
              },
              {
                text: `❌ Hủy lệnh`,
                callback_data: `dep_cancel:${deposit.depositId}`,
              },
            ],
          ],
        }
      : undefined;

  const res = await sendTelegramMessage(lines.join("\n"), undefined, replyMarkup);
  if (!res.ok && res.error !== "Chưa cấu hình Bot Token hoặc Chat ID") {
    console.warn("Telegram deposit notification failed:", res.error);
  }
}
