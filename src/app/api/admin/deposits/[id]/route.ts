import { NextRequest, NextResponse } from "next/server";
import { parseId, requireAdmin } from "@/lib/admin-api";
import { approveDepositTransaction } from "@/lib/deposits";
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
    const action = String(body?.action ?? "").toUpperCase();
    const adminNote = String(body?.adminNote ?? "").trim().slice(0, 250);

    if (action === "APPROVE") {
      const result = await approveDepositTransaction({
        depositId: id,
        source: "ADMIN_MANUAL",
        adminNote,
      });

      return NextResponse.json({
        deposit: {
          ...result.deposit,
          username: result.deposit.user.username,
          userEmail: result.deposit.user.email,
          approvedAt: result.deposit.approvedAt?.toISOString() ?? null,
          createdAt: result.deposit.createdAt.toISOString(),
        },
        balance: result.balance,
      });
    }

    if (action === "CANCEL") {
      const updated = await prisma.depositRequest.updateMany({
        where: { id, status: "PENDING" },
        data: { status: "CANCELLED", adminNote },
      });
      if (updated.count === 0) {
        return NextResponse.json(
          { error: "Lệnh nạp không tồn tại hoặc đã được xử lý trước đó." },
          { status: 400 }
        );
      }
      const row = await prisma.depositRequest.findUnique({
        where: { id },
        include: { user: { select: { username: true, email: true } } },
      });
      return NextResponse.json({
        deposit: row
          ? {
              ...row,
              username: row.user.username,
              userEmail: row.user.email,
              approvedAt: row.approvedAt?.toISOString() ?? null,
              createdAt: row.createdAt.toISOString(),
            }
          : null,
      });
    }

    return NextResponse.json(
      { error: "Hành động không hợp lệ (APPROVE hoặc CANCEL)." },
      { status: 400 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "DEPOSIT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Không tìm thấy lệnh nạp" },
          { status: 404 }
        );
      }
      if (error.message === "ALREADY_PROCESSED") {
        return NextResponse.json(
          { error: "Lệnh nạp này đã được duyệt hoặc hủy trước đó." },
          { status: 400 }
        );
      }
    }
    console.error("PATCH /api/admin/deposits/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xử lý lệnh nạp" },
      { status: 500 }
    );
  }
}
