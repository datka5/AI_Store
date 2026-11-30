import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.shopConfig.upsert({
      where: { id: 1 },
      update: {
        storeName: String(body.storeName ?? "AI Store").trim() || "AI Store",
        slogan: String(body.slogan ?? "").trim(),
        announcement: String(body.announcement ?? "").trim(),
        zaloUrl: String(body.zaloUrl ?? "").trim(),
        telegramUrl: String(body.telegramUrl ?? "").trim(),
        facebookUrl: String(body.facebookUrl ?? "").trim(),
        phone: String(body.phone ?? "").trim(),
        supportNote: String(body.supportNote ?? "").trim(),
        depositNote: String(body.depositNote ?? "").trim(),
        bankCode: String(body.bankCode ?? "MB").trim() || "MB",
        bankAccount: String(body.bankAccount ?? "").trim(),
        bankAccountName: String(body.bankAccountName ?? "").trim().toUpperCase(),
        depositWebhookSecret: String(body.depositWebhookSecret ?? "").trim(),
        telegramBotToken: String(body.telegramBotToken ?? "").trim(),
        telegramChatId: String(body.telegramChatId ?? "").trim(),
      },
      create: {
        id: 1,
        storeName: String(body.storeName ?? "AI Store").trim() || "AI Store",
        slogan: String(body.slogan ?? "").trim(),
        announcement: String(body.announcement ?? "").trim(),
        zaloUrl: String(body.zaloUrl ?? "").trim(),
        telegramUrl: String(body.telegramUrl ?? "").trim(),
        facebookUrl: String(body.facebookUrl ?? "").trim(),
        phone: String(body.phone ?? "").trim(),
        supportNote: String(body.supportNote ?? "").trim(),
        depositNote: String(body.depositNote ?? "").trim(),
        bankCode: String(body.bankCode ?? "MB").trim() || "MB",
        bankAccount: String(body.bankAccount ?? "").trim(),
        bankAccountName: String(body.bankAccountName ?? "").trim().toUpperCase(),
        depositWebhookSecret: String(body.depositWebhookSecret ?? "").trim(),
        telegramBotToken: String(body.telegramBotToken ?? "").trim(),
        telegramChatId: String(body.telegramChatId ?? "").trim(),
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/config error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật cấu hình cửa hàng" },
      { status: 500 }
    );
  }
}
