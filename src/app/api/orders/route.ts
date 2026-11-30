import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserOrders } from "@/lib/store-data";
import { notifyNewOrderTelegram } from "@/lib/telegram";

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
    const rawQty = Number(body?.quantity ?? 0);
    const targetLink = String(body?.targetLink ?? "").trim().slice(0, 300);
    const extraNote = String(body?.userNote ?? "").trim().slice(0, 250);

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

      const isPer1k = product.pricingMode === "PER_1K";
      const isContact =
        product.pricingMode === "CONTACT" || product.stockStatus === "CONTACT";

      let quantity = 1;
      let totalPrice = product.price;

      if (isPer1k) {
        if (!targetLink) {
          throw new Error("MISSING_TARGET_LINK");
        }
        quantity = Math.round(rawQty);
        const minQ = Math.max(1, product.minQty || 100);
        const maxQ = Math.max(minQ, product.maxQty || 100000);
        if (!Number.isFinite(quantity) || quantity < minQ || quantity > maxQ) {
          throw new Error(`INVALID_QTY:${minQ}:${maxQ}`);
        }
        totalPrice = Math.max(1, Math.round((quantity / 1000) * product.price));
      } else if (isContact && product.price === 0) {
        if (!targetLink && !extraNote) {
          throw new Error("MISSING_REQUEST_INFO");
        }
        totalPrice = 0;
      }

      const combinedNote = [
        targetLink ? `Link/ID: ${targetLink}` : "",
        isPer1k ? `SL: ${quantity.toLocaleString("vi-VN")}` : "",
        extraNote,
      ]
        .filter(Boolean)
        .join(" | ")
        .slice(0, 400);

      if (totalPrice > 0) {
        const debit = await tx.user.updateMany({
          where: {
            id: user.id,
            status: "active",
            balance: { gte: totalPrice },
          },
          data: {
            balance: { decrement: totalPrice },
          },
        });

        if (debit.count === 0) {
          throw new Error("INSUFFICIENT_BALANCE");
        }
      }

      if (product.stockCount !== null) {
        const dec = await tx.product.updateMany({
          where: { id: product.id, stockCount: { gt: 0 } },
          data: { stockCount: { decrement: 1 } },
        });
        if (dec.count === 0) {
          throw new Error("OUT_OF_STOCK");
        }
        const refreshedProd = await tx.product.findUnique({
          where: { id: product.id },
          select: { stockCount: true },
        });
        if (refreshedProd && (refreshedProd.stockCount ?? 0) <= 0) {
          await tx.product.update({
            where: { id: product.id },
            data: { stockStatus: "OUT_OF_STOCK" },
          });
        }
      }

      const suffix = Math.floor(100 + Math.random() * 900);
      const orderCode = `AIS-${Date.now().toString().slice(-5)}${suffix}`;

      const displayProductName = isPer1k
        ? `${product.name} (${quantity.toLocaleString("vi-VN")} lượt)`
        : product.name;

      const order = await tx.order.create({
        data: {
          orderCode,
          userId: user.id,
          productId: product.id,
          brandName: product.brand.name,
          productName: displayProductName,
          price: totalPrice,
          status: "PENDING",
          deliveryInfo:
            totalPrice === 0
              ? "Đã gửi yêu cầu dịch vụ tới Admin. Admin sẽ kiểm tra & phản hồi báo giá cho bạn."
              : "Đơn đã thanh toán bằng ví. Chờ Admin kiểm tra & xử lý/giao thông tin tại đây.",
          userNote: combinedNote,
        },
      });

      const freshUser = await tx.user.findUnique({
        where: { id: user.id },
        select: { balance: true },
      });

      if (totalPrice > 0) {
        await tx.walletTransaction.create({
          data: {
            userId: user.id,
            type: "PURCHASE",
            amount: totalPrice,
            balanceAfter: freshUser?.balance ?? 0,
            description: `Mua ${product.brand.name} - ${displayProductName} (${order.orderCode})`,
          },
        });
      }

      return {
        order: { ...order, createdAt: order.createdAt.toISOString() },
        balance: freshUser?.balance ?? 0,
        combinedNote,
      };
    });

    await notifyNewOrderTelegram({
      orderCode: result.order.orderCode,
      username: user.username,
      userEmail: user.email,
      brandName: result.order.brandName,
      productName: result.order.productName,
      price: result.order.price,
      userNote: result.combinedNote,
    });

    return NextResponse.json(
      { order: result.order, balance: result.balance },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "MISSING_TARGET_LINK") {
        return NextResponse.json(
          { error: "Vui lòng nhập Link bài viết / tài khoản / ID cần chạy." },
          { status: 400 }
        );
      }
      if (error.message === "MISSING_REQUEST_INFO") {
        return NextResponse.json(
          { error: "Vui lòng nhập Link/tài khoản hoặc mô tả yêu cầu xử lý." },
          { status: 400 }
        );
      }
      if (error.message.startsWith("INVALID_QTY:")) {
        const [, minQ, maxQ] = error.message.split(":");
        return NextResponse.json(
          {
            error: `Số lượng phải từ ${Number(minQ).toLocaleString("vi-VN")} đến ${Number(maxQ).toLocaleString("vi-VN")}.`,
          },
          { status: 400 }
        );
      }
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
