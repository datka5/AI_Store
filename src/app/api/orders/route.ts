import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserOrders } from "@/lib/store-data";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const orders = await getUserOrders(user.id);
  return NextResponse.json({ orders, balance: user.balance });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để thanh toán bằng ví." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const productId = Number(body?.productId);
    const userNote = String(body?.userNote ?? "").trim().slice(0, 250);

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { error: "Sản phẩm không hợp lệ" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: productId },
        include: { brand: true },
      });

      if (!product || !product.isVisible) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      if (product.stockStatus === "OUT_OF_STOCK") {
        throw new Error("OUT_OF_STOCK");
      }

      if (product.stockCount !== null && product.stockCount <= 0) {
        throw new Error("OUT_OF_STOCK");
      }

      const debit = await tx.user.updateMany({
        where: {
          id: user.id,
          status: "active",
          balance: { gte: product.price },
        },
        data: {
          balance: { decrement: product.price },
        },
      });

      if (debit.count === 0) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      if (product.stockCount !== null) {
        const updatedStock = product.stockCount - 1;
        await tx.product.update({
          where: { id: product.id },
          data: {
            stockCount: updatedStock,
            stockStatus: updatedStock <= 0 ? "OUT_OF_STOCK" : product.stockStatus,
          },
        });
      }

      const suffix = Math.floor(100 + Math.random() * 900);
      const orderCode = `AIS-${Date.now().toString().slice(-5)}${suffix}`;

      const order = await tx.order.create({
        data: {
          orderCode,
          userId: user.id,
          productId: product.id,
          brandName: product.brand.name,
          productName: product.name,
          price: product.price,
          status: "PENDING",
          deliveryInfo:
            "Đơn đã thanh toán bằng ví. Chờ Admin kiểm tra & gửi thông tin tài khoản/key tại đây.",
          userNote,
        },
      });

      const freshUser = await tx.user.findUnique({
        where: { id: user.id },
        select: { balance: true },
      });

      await tx.walletTransaction.create({
        data: {
          userId: user.id,
          type: "PURCHASE",
          amount: product.price,
          balanceAfter: freshUser?.balance ?? 0,
          description: `Mua gói ${product.brand.name} - ${product.name} (${order.orderCode})`,
        },
      });

      return {
        order: { ...order, createdAt: order.createdAt.toISOString() },
        balance: freshUser?.balance ?? 0,
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Gói dịch vụ không tồn tại hoặc đã ngừng bán." },
          { status: 404 }
        );
      }
      if (error.message === "OUT_OF_STOCK") {
        return NextResponse.json(
          { error: "Gói dịch vụ này hiện đã hết hàng." },
          { status: 400 }
        );
      }
      if (error.message === "INSUFFICIENT_BALANCE") {
        return NextResponse.json(
          {
            error:
              "Số dư ví không đủ để thanh toán gói này. Vui lòng bấm '+ Nạp' để nạp thêm tiền.",
          },
          { status: 400 }
        );
      }
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng lúc này." },
      { status: 500 }
    );
  }
}
