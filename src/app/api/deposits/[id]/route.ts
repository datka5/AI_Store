import { NextRequest, NextResponse } from "next/server";
import { parseId } from "@/lib/admin-api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifyDepositRequestTelegram } from "@/lib/telegram";
import { getBankLabel } from "@/lib/vietqr";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  try {
    const dep = await prisma.depositRequest.findFirst({
      where: { id, userId: user.id },
    });

    if (!dep) {
      return NextResponse.json(
        { error: "Không tìm thấy lệnh nạp" },
        { status: 404 }
      );
    }

    if (dep.status !== "PENDING") {
      return NextResponse.json(
        { error: "Lệnh nạp này đã được xử lý trước đó." },
        { status: 400 }
      );
    }

    const cfg = await prisma.shopConfig.findUnique({
      where: { id: 1 },
      select: { bankCode: true, bankAccount: true },
    });

    await notifyDepositRequestTelegram({
      depositId: dep.id,
      depositCode: dep.depositCode,
      username: user.username,
      userEmail: user.email,
      amount: dep.amount,
      bankLabel: cfg?.bankAccount
        ? `${getBankLabel(cfg.bankCode)} (${cfg.bankAccount})`
        : undefined,
      autoApproved: false,
    });

    return NextResponse.json({ notified: true });
  } catch (error) {
    console.error("POST /api/deposits/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể gửi thông báo xác nhận" },
      { status: 500 }
    );
  }
}
