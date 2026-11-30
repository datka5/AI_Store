import { approveDepositTransaction } from "@/lib/deposits";
import { formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import {
  answerTelegramCallback,
  editTelegramMessage,
} from "@/lib/telegram";

export interface TelegramCallbackQuery {
  id?: string;
  from?: { id?: number; username?: string };
  data?: string;
  message?: {
    message_id?: number;
    chat?: { id?: number };
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Shared processor for Telegram inline button callbacks.
 * Reused by both /api/webhooks/telegram (production) and scripts/telegram-poll.ts (local).
 */
export async function processTelegramCallbackQuery(
  cq: TelegramCallbackQuery,
  creds: { token: string; chatId: string }
): Promise<{ status: string; detail?: string }> {
  if (!cq.id || !cq.data) {
    return { status: "ignored" };
  }

  const { token, chatId } = creds;
  const senderId = String(cq.from?.id ?? "");
  const msgChatId = String(cq.message?.chat?.id ?? "");
  if (senderId !== chatId && msgChatId !== chatId) {
    await answerTelegramCallback(
      cq.id,
      "⛔ Bạn không có quyền duyệt lệnh này.",
      true,
      { token, chatId }
    );
    return { status: "unauthorized" };
  }

  const [action, rawDepositId] = cq.data.split(":");
  const depositId = Number(rawDepositId);
  if (!Number.isInteger(depositId) || depositId <= 0) {
    await answerTelegramCallback(cq.id, "Mã lệnh không hợp lệ", true, {
      token,
      chatId,
    });
    return { status: "invalid_id" };
  }

  const targetChatId = cq.message?.chat?.id ?? chatId;
  const messageId = cq.message?.message_id;

  if (action === "dep_approve") {
    try {
      const result = await approveDepositTransaction({
        depositId,
        source: "TELEGRAM_BOT",
        adminNote: "Duyệt qua nút bấm Bot Telegram",
      });

      await answerTelegramCallback(
        cq.id,
        `✅ Đã cộng +${formatVnd(result.deposit.amount)} cho @${result.deposit.user.username}!`,
        false,
        { token, chatId }
      );

      if (messageId) {
        const text = [
          `✅ <b>ĐÃ DUYỆT NẠP VÍ (TELEGRAM BOT)</b>`,
          ``,
          `• <b>Mã nạp:</b> <code>${escapeHtml(result.deposit.depositCode)}</code>`,
          `• <b>Khách hàng:</b> @${escapeHtml(result.deposit.user.username)} (${escapeHtml(result.deposit.user.email)})`,
          `• <b>Đã cộng:</b> <b>+${escapeHtml(formatVnd(result.deposit.amount))}</b>`,
          `• <b>Số dư mới:</b> <b>${escapeHtml(formatVnd(result.balance))}</b>`,
          `• <b>Trạng thái:</b> Hoàn tất`,
        ].join("\n");
        await editTelegramMessage(targetChatId, messageId, text, {
          token,
          chatId,
        });
      }
      return {
        status: "approved",
        detail: `${result.deposit.depositCode} (+${formatVnd(result.deposit.amount)}) -> @${result.deposit.user.username}`,
      };
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      if (code === "ALREADY_PROCESSED") {
        const row = await prisma.depositRequest.findUnique({
          where: { id: depositId },
          include: { user: { select: { username: true } } },
        });
        await answerTelegramCallback(
          cq.id,
          "Lệnh nạp này đã được xử lý trước đó.",
          false,
          { token, chatId }
        );
        if (messageId && row) {
          await editTelegramMessage(
            targetChatId,
            messageId,
            `ℹ️ Lệnh <code>${escapeHtml(row.depositCode)}</code> (@${escapeHtml(row.user.username)}) — Trạng thái: <b>${escapeHtml(row.status)}</b>`,
            { token, chatId }
          );
        }
        return { status: "already_processed" };
      }
      await answerTelegramCallback(
        cq.id,
        "Không tìm thấy hoặc không thể duyệt lệnh này.",
        true,
        { token, chatId }
      );
      return { status: "error", detail: code };
    }
  }

  if (action === "dep_cancel") {
    const updated = await prisma.depositRequest.updateMany({
      where: { id: depositId, status: "PENDING" },
      data: {
        status: "CANCELLED",
        adminNote: "Hủy qua nút bấm Bot Telegram",
      },
    });

    const row = await prisma.depositRequest.findUnique({
      where: { id: depositId },
      include: { user: { select: { username: true, email: true } } },
    });

    await answerTelegramCallback(
      cq.id,
      updated.count === 0
        ? "Lệnh nạp đã được xử lý trước đó."
        : "❌ Đã hủy lệnh nạp.",
      false,
      { token, chatId }
    );

    if (messageId && row) {
      const text = [
        `❌ <b>ĐÃ HỦY LỆNH NẠP</b>`,
        ``,
        `• <b>Mã nạp:</b> <code>${escapeHtml(row.depositCode)}</code>`,
        `• <b>Khách hàng:</b> @${escapeHtml(row.user.username)} (${escapeHtml(row.user.email)})`,
        `• <b>Số tiền:</b> ${escapeHtml(formatVnd(row.amount))}`,
        `• <b>Trạng thái:</b> ${escapeHtml(row.status)}`,
      ].join("\n");
      await editTelegramMessage(targetChatId, messageId, text, {
        token,
        chatId,
      });
    }
    return {
      status: updated.count === 0 ? "already_processed" : "cancelled",
      detail: row?.depositCode,
    };
  }

  await answerTelegramCallback(cq.id, "Hành động không hỗ trợ", false, {
    token,
    chatId,
  });
  return { status: "unsupported" };
}
