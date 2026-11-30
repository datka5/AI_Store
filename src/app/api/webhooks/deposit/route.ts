import { NextRequest, NextResponse } from "next/server";
import { approveDepositTransaction } from "@/lib/deposits";
import { prisma } from "@/lib/prisma";
import { notifyDepositRequestTelegram } from "@/lib/telegram";

/**
 * Webhook endpoint compatible with SePay & PayOS / bank transfer webhooks.
 * Auth: checks Authorization header ("Apikey <secret>" / "Bearer <secret>"),
 * "x-webhook-secret", or "?secret=" against ShopConfig.depositWebhookSecret.
 */
export async function POST(req: NextRequest) {
  try {
    const cfg = await prisma.shopConfig.findUnique({
      where: { id: 1 },
      select: { depositWebhookSecret: true },
    });

    const configuredSecret = cfg?.depositWebhookSecret?.trim() || "";
    if (!configuredSecret) {
      return NextResponse.json(
        { error: "Webhook Secret chưa được cấu hình trong /admin" },
        { status: 403 }
      );
    }

    const authHeader = req.headers.get("authorization") ?? "";
    const bearerToken = authHeader.replace(/^(Apikey|Bearer)\s+/i, "").trim();
    const headerSecret = req.headers.get("x-webhook-secret")?.trim() ?? "";
    const querySecret = req.nextUrl.searchParams.get("secret")?.trim() ?? "";
    const provided = bearerToken || headerSecret || querySecret;

    if (!provided || provided !== configuredSecret) {
      return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
    }

    const body = (await req.json()) as Record<string, unknown>;

    // Ignore outgoing SePay bank transfers if transferType is explicitly "out"
    if (
      typeof body.transferType === "string" &&
      body.transferType.toLowerCase() === "out"
    ) {
      return NextResponse.json({ success: true, ignored: "outgoing_transfer" });
    }

    // PayOS format nests transaction fields under body.data
    const payload =
      body.data && typeof body.data === "object"
        ? (body.data as Record<string, unknown>)
        : body;

    const rawContent = String(
      payload.content ?? payload.description ?? body.content ?? ""
    );
    const amount = Math.round(
      Number(payload.transferAmount ?? payload.amount ?? body.transferAmount ?? 0)
    );
    const bankReference = String(
      payload.referenceCode ?? payload.reference ?? payload.id ?? body.id ?? ""
    ).trim();

    if (!rawContent || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Thiếu nội dung chuyển khoản hoặc số tiền hợp lệ" },
        { status: 400 }
      );
    }

    const match = rawContent.toUpperCase().match(/NAP\d{6}/);
    if (!match) {
      return NextResponse.json({
        success: true,
        matched: false,
        message: "Không tìm thấy mã lệnh dạng NAPxxxxxx trong nội dung",
      });
    }

    const depositCode = match[0];
    const reqRow = await prisma.depositRequest.findUnique({
      where: { depositCode },
    });

    if (!reqRow) {
      return NextResponse.json({
        success: true,
        matched: false,
        depositCode,
        message: "Không tìm thấy lệnh nạp tương ứng",
      });
    }

    if (reqRow.status !== "PENDING") {
      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        depositCode,
      });
    }

    const source =
      body.data && body.code !== undefined ? "WEBHOOK_PAYOS" : "WEBHOOK_SEPAY";

    const result = await approveDepositTransaction({
      depositId: reqRow.id,
      source,
      bankReference: bankReference || `${source}-${Date.now()}`,
      overrideAmount: amount,
      adminNote: `Tự động đối soát (${rawContent.slice(0, 120)})`,
    });

    await notifyDepositRequestTelegram({
      depositCode: result.deposit.depositCode,
      username: result.deposit.user.username,
      userEmail: result.deposit.user.email,
      amount,
      autoApproved: true,
      source,
    });

    return NextResponse.json({
      success: true,
      approved: true,
      depositCode: result.deposit.depositCode,
      creditedAmount: amount,
      balance: result.balance,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "DUPLICATE_BANK_REFERENCE"
    ) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        message: "Giao dịch ngân hàng này đã được xử lý trước đó.",
      });
    }
    console.error("POST /api/webhooks/deposit error:", error);
    return NextResponse.json(
      { error: "Lỗi xử lý webhook nạp tiền" },
      { status: 500 }
    );
  }
}
