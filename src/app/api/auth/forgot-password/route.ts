import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim();
    if (!email) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập địa chỉ email." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Nếu email tồn tại trong hệ thống, quản trị viên sẽ hỗ trợ đặt lại mật khẩu. Vui lòng liên hệ Admin AI Store qua Zalo/Telegram để được cấp lại nhanh.",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Lỗi xử lý yêu cầu." },
      { status: 400 }
    );
  }
}
