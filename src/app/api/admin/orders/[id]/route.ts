import { NextRequest, NextResponse } from "next/server";
import { parseId, requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const nextStatus =
      body.status === "COMPLETED" ||
      body.status === "CANCELLED" ||
      body.status === "PENDING"
        ? body.status
        : undefined;
    const deliveryInfo =
      body.deliveryInfo !== undefined ? String(body.deliveryInfo).trim() : undefined;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({ where: { id } });
      if (!existing) throw new Error("NOT_FOUND");

      // Refund balance once if transitioning to CANCELLED from non-cancelled state
      if (nextStatus === "CANCELLED" && existing.status !== "CANCELLED") {
        const refundedUser = await tx.user.update({
          where: { id: existing.userId },
          data: { balance: { increment: existing.price } },
          select: { balance: true },
        });
        await tx.walletTransaction.create({
          data: {
            userId: existing.userId,
            type: "REFUND",
            amount: existing.price,
            balanceAfter: refundedUser.balance,
            description: `Hoàn tiền đơn ${existing.orderCode} (${existing.productName})`,
          },
        });
      }

      return tx.order.update({
        where: { id },
        data: {
          ...(nextStatus ? { status: nextStatus } : {}),
          ...(deliveryInfo !== undefined ? { deliveryInfo } : {}),
        },
      });
    });

    return NextResponse.json({
      ...updated,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng" },
        { status: 404 }
      );
    }
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật đơn hàng" },
      { status: 500 }
    );
  }
}
