import { prisma } from "../src/lib/prisma";
import { resolveTelegramCreds } from "../src/lib/telegram";
import {
  processTelegramCallbackQuery,
  type TelegramCallbackQuery,
} from "../src/lib/telegram-callbacks";

async function startPolling() {
  let offset = 0;
  let dbHost = "unknown";
  try {
    dbHost = new URL(process.env.DATABASE_URL || "").host || "local";
  } catch {
    dbHost = "local";
  }
  console.log(
    `[TG-Poll] Đang lắng nghe nút bấm Duyệt/Hủy trên Telegram (DB: ${dbHost})...`
  );

  while (true) {
    try {
      const { token, chatId } = await resolveTelegramCreds();
      if (!token || !chatId) {
        await new Promise((r) => setTimeout(r, 4000));
        continue;
      }

      const params = new URLSearchParams({
        timeout: "25",
        allowed_updates: JSON.stringify(["callback_query"]),
      });
      if (offset > 0) params.set("offset", String(offset));

      const res = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(token)}/getUpdates?${params.toString()}`,
        { signal: AbortSignal.timeout(30000) }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        description?: string;
        result?: Array<{
          update_id: number;
          callback_query?: TelegramCallbackQuery;
        }>;
      };

      if (!res.ok || !data.ok) {
        console.warn("[TG-Poll] Telegram API:", data.description || res.status);
        await new Promise((r) => setTimeout(r, 4000));
        continue;
      }

      for (const update of data.result ?? []) {
        offset = Math.max(offset, update.update_id + 1);
        if (update.callback_query) {
          const outcome = await processTelegramCallbackQuery(
            update.callback_query,
            { token, chatId }
          );
          console.log(
            `[TG-Poll] Callback ${update.callback_query.data} -> ${outcome.status}${
              outcome.detail ? ` (${outcome.detail})` : ""
            }`
          );
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.toLowerCase().includes("timeout") && !msg.toLowerCase().includes("abort")) {
        console.warn("[TG-Poll] Lỗi:", msg);
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

startPolling().catch(async (err) => {
  console.error("[TG-Poll] Fatal:", err);
  await prisma.$disconnect();
  process.exit(1);
});
