import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserDeposits } from "@/lib/store-data";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const deposits = await getUserDeposits(user.id);
  return NextResponse.json({ deposits, balance: user.balance });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để tạo lệnh nạp." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const amount = Math.round(Number(body?.amount));
    if (!Number.isFinite(amount) || amount < 10000 || amount > 50000000) {
      return NextResponse.json(
        { error: "Số tiền nạp phải từ 10.000 đ đến 50.000.000 đ." },
        { status: 400 }
      );
    }

    const suffix = Math.floor(100000 + Math.random() * 900000);
    const depositCode = `NAP${suffix}`;

    const created = await prisma.depositRequest.create({
      data: {
        depositCode,
        userId: user.id,
        amount,
        status: "PENDING",
        source: "VIETQR_MANUAL",
      },
    });

    return NextResponse.json(
      {
        deposit: {
          ...created,
          approvedAt: null,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/deposits error:", error);
    return NextResponse.json(
      { error: "Không thể tạo lệnh nạp tiền" },
      { status: 500 }
    );
  }
}
