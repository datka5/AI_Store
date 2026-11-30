import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedSocialCategories } from "./seed-social";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const demoUserHash = await bcrypt.hash("123456", 10);

  await prisma.user.upsert({
    where: { email: "admin@aistore.vn" },
    update: {},
    create: {
      username: "admin",
      email: "admin@aistore.vn",
      password: adminHash,
      role: "admin",
      status: "active",
      balance: 1000000,
      phone: "",
      note: "Tài khoản quản trị mặc định",
    },
  });

  await prisma.user.upsert({
    where: { email: "khachhang@aistore.vn" },
    update: {},
    create: {
      username: "khachhang",
      email: "khachhang@aistore.vn",
      password: demoUserHash,
      role: "user",
      status: "active",
      balance: 500000,
      phone: "",
      note: "Tài khoản thành viên mẫu",
    },
  });

  await prisma.shopConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      storeName: "AI Store",
      slogan: "Bảng báo giá tài khoản AI & Dịch vụ số — Minh bạch, cập nhật liên tục",
      announcement:
        "Chọn gói dịch vụ bạn cần, bấm Đặt mua bằng ví hoặc Liên hệ trực tiếp để được hỗ trợ kích hoạt nhanh.",
      zaloUrl: "",
      telegramUrl: "",
      facebookUrl: "",
      phone: "",
      supportNote:
        "Vui lòng nhắn tin qua Zalo / Telegram / Facebook kèm tên gói để kiểm tra và kích hoạt nhanh nhất.",
      depositNote:
        "Chuyển khoản theo nội dung: NAP <Tên đăng nhập của bạn>. Sau khi chuyển khoản, nhắn tin qua Zalo / Telegram để Admin cộng số dư vào ví ngay.",
    },
  });

  const existingCategories = await prisma.category.count();
  if (existingCategories > 0) {
    console.log("Database already seeded. Skipping sample data creation.");
    return;
  }

  const aiAgent = await prisma.category.create({
    data: {
      name: "AI Agent",
      slug: "ai-agent",
      groupName: "AI & LẬP TRÌNH",
      icon: "Bot",
      description:
        "Cursor, Codex, Claude, ChatGPT, Gemini... Bảng giá cập nhật theo ngày, hỗ trợ kích hoạt và bảo hành rõ ràng.",
      sortOrder: 1,
      isVisible: true,
    },
  });

  // Hidden categories prepared for future expansion
  await prisma.category.createMany({
    data: [
      {
        name: "VPS",
        slug: "vps",
        groupName: "HẠ TẦNG & PROXY",
        icon: "Server",
        description: "Máy chủ ảo hiệu năng cao, ổn định cho công việc và tool MMO.",
        sortOrder: 2,
        isVisible: false,
      },
      {
        name: "Proxy Cloud",
        slug: "proxy-cloud",
        groupName: "HẠ TẦNG & PROXY",
        icon: "Cloud",
        description: "Proxy dân cư & Datacenter tốc độ cao.",
        sortOrder: 3,
        isVisible: false,
      },
      {
        name: "Proxy Ngoại",
        slug: "proxy-ngoai",
        groupName: "HẠ TẦNG & PROXY",
        icon: "Globe",
        description: "Proxy US, EU, Sing sạch chuyên dùng cho tài khoản AI & dịch vụ quốc tế.",
        sortOrder: 4,
        isVisible: false,
      },
      {
        name: "Mạng xã hội",
        slug: "mang-xa-hoi",
        groupName: "MẠNG XÃ HỘI",
        icon: "Share2",
        description: "Các dịch vụ hỗ trợ nền tảng mạng xã hội.",
        sortOrder: 5,
        isVisible: false,
      },
    ],
  });

  const brandsData = [
    {
      name: "ChatGPT",
      slug: "chatgpt",
      color: "#10a37f",
      badgeText: "GPT",
      sortOrder: 1,
      products: [
        {
          name: "ChatGPT Plus Shared | 1M | BH Full",
          price: 120000,
          originalPrice: 250000,
          stockStatus: "IN_STOCK",
          stockCount: 23,
          warranty: "Bảo hành trọn thời gian gói",
          badge: "Giá tốt",
          features:
            "Đổi mật khẩu acc = mất bảo hành\nDùng chung tối đa 4 người (4 thiết bị)\nHỗ trợ GPT-4o, o3, tạo ảnh & phân tích file",
          sortOrder: 1,
        },
        {
          name: "GPT Plus 1 Tháng | Cấp riêng | Bảo Hành Full",
          price: 220000,
          originalPrice: 470000,
          stockStatus: "IN_STOCK",
          stockCount: 98,
          warranty: "Bảo hành 30 ngày 1 đổi 1",
          badge: "Bán chạy",
          features:
            "Hàng pay bằng Apple Pay chuẩn, tỷ lệ die dưới 2%\nĐịnh dạng bàn giao: Email | Pass | 2FA\nDùng riêng tư toàn bộ lịch sử chat",
          sortOrder: 2,
        },
        {
          name: "CHAT GPT Plus 1 Tháng | BH 24h",
          price: 139000,
          originalPrice: 250000,
          stockStatus: "IN_STOCK",
          stockCount: 41,
          warranty: "Bảo hành đăng nhập 24h",
          badge: "",
          features:
            "Hàng pay bằng Apple Pay chuẩn, tỷ lệ die dưới 2%\nĐịnh dạng bàn giao: Email | Pass | 2FA\nPhù hợp dùng trải nghiệm hoặc ngắn hạn",
          sortOrder: 3,
        },
      ],
    },
    {
      name: "Codex AI",
      slug: "codex-ai",
      color: "#6366f1",
      badgeText: "CDX",
      sortOrder: 2,
      products: [
        {
          name: "Codex AI CLI / Cloud | Gói 1 Tháng",
          price: 290000,
          originalPrice: 520000,
          stockStatus: "IN_STOCK",
          stockCount: 15,
          warranty: "Bảo hành 30 ngày",
          badge: "Hot",
          features:
            "Hỗ trợ OpenAI Codex agent lập trình tự động\nKết nối mượt qua CLI & IDE\nHỗ trợ hướng dẫn cài đặt ban đầu",
          sortOrder: 1,
        },
        {
          name: "Codex AI Team Slot | 1 Tháng",
          price: 450000,
          originalPrice: 750000,
          stockStatus: "IN_STOCK",
          stockCount: 8,
          warranty: "Bảo hành full 30 ngày",
          badge: "",
          features:
            "Invite trực tiếp qua email chính chủ\nQuota cao cho tác vụ coding nặng\nKhông lo mất dữ liệu workspace",
          sortOrder: 2,
        },
      ],
    },
    {
      name: "Claude Max",
      slug: "claude-max",
      color: "#d97706",
      badgeText: "CLD",
      sortOrder: 3,
      products: [
        {
          name: "Claude Pro 1 Tháng | Tài khoản riêng",
          price: 390000,
          originalPrice: 550000,
          stockStatus: "IN_STOCK",
          stockCount: 12,
          warranty: "Bảo hành 30 ngày",
          badge: "Bán chạy",
          features:
            "Truy cập Claude Sonnet & Opus mới nhất\nHỗ trợ Claude Code & Artifacts mượt mà\nTài khoản riêng tư, ổn định cao",
          sortOrder: 1,
        },
        {
          name: "Claude Max 5x | 1 Tháng",
          price: 1650000,
          originalPrice: 2500000,
          stockStatus: "CONTACT",
          stockCount: null,
          warranty: "Bảo hành full tháng",
          badge: "Pro Dev",
          features:
            "Giới hạn usage gấp 5 lần bản Pro\nChuyên dụng cho Claude Code dự án lớn\nNhắn tin trước để kiểm tra slot kích hoạt",
          sortOrder: 2,
        },
      ],
    },
    {
      name: "Gemini Pro",
      slug: "gemini-pro",
      color: "#3b82f6",
      badgeText: "GMP",
      sortOrder: 4,
      products: [
        {
          name: "Google AI Pro (Gemini Advanced) | 1 Năm",
          price: 350000,
          originalPrice: 1200000,
          stockStatus: "IN_STOCK",
          stockCount: 19,
          warranty: "Bảo hành 12 tháng",
          badge: "Tiết kiệm",
          features:
            "Nâng cấp chính chủ hoặc cấp acc sẵn\nKèm 2TB Google One & Gemini trong Workspace\nTruy cập model Gemini Pro mới nhất",
          sortOrder: 1,
        },
      ],
    },
    {
      name: "Cursor AI Pro",
      slug: "cursor-ai-pro",
      color: "#e2e8f0",
      badgeText: "CUR",
      sortOrder: 5,
      products: [
        {
          name: "Cursor AI Pro | 1 Tháng Cấp Sẵn",
          price: 260000,
          originalPrice: 520000,
          stockStatus: "IN_STOCK",
          stockCount: 34,
          warranty: "Bảo hành 30 ngày",
          badge: "Bán chạy",
          features:
            "Đầy đủ fast requests & Agent mode\nĐăng nhập trực tiếp trên app Cursor\nHỗ trợ đa model: Claude, GPT, Gemini",
          sortOrder: 1,
        },
        {
          name: "Cursor AI Pro+ | Quota Cao 1 Tháng",
          price: 590000,
          originalPrice: 1100000,
          stockStatus: "IN_STOCK",
          stockCount: 9,
          warranty: "Bảo hành 30 ngày",
          badge: "",
          features:
            "Phù hợp dev vibe-code cường độ cao\nHạn chế chạm ngưỡng rate limit\nHỗ trợ đổi mới nhanh nếu lỗi hệ thống",
          sortOrder: 2,
        },
      ],
    },
    {
      name: "Deepseek",
      slug: "deepseek",
      color: "#2563eb",
      badgeText: "DS",
      sortOrder: 6,
      products: [
        {
          name: "Deepseek API Credit | Gói nạp $10",
          price: 210000,
          originalPrice: 280000,
          stockStatus: "IN_STOCK",
          stockCount: 27,
          warranty: "Bảo hành số dư chuẩn",
          badge: "",
          features:
            "Nạp trực tiếp hoặc cấp key API riêng\nDùng cho Roo Code, Cline, tool automation\nChi phí cực rẻ so với các model khác",
          sortOrder: 1,
        },
      ],
    },
    {
      name: "Gemini",
      slug: "gemini",
      color: "#06b6d4",
      badgeText: "GEM",
      sortOrder: 7,
      products: [
        {
          name: "Gemini API Key Tier 1 | Có sẵn Billing",
          price: 180000,
          originalPrice: 300000,
          stockStatus: "IN_STOCK",
          stockCount: 14,
          warranty: "Bảo hành key hoạt động",
          badge: "",
          features:
            "Mở khóa rate limit cao cho dev & tool\nHoạt động ổn định qua Google AI Studio\nBàn giao key sạch, hướng dẫn test ngay",
          sortOrder: 1,
        },
      ],
    },
    {
      name: "GLM",
      slug: "glm",
      color: "#8b5cf6",
      badgeText: "GLM",
      sortOrder: 8,
      products: [
        {
          name: "GLM Coding Plan | 1 Tháng",
          price: 190000,
          originalPrice: 350000,
          stockStatus: "IN_STOCK",
          stockCount: 16,
          warranty: "Bảo hành 30 ngày",
          badge: "Mới",
          features:
            "Tối ưu tốt cho lập trình & agent CLI\nTốc độ phản hồi nhanh, ổn định\nHỗ trợ tích hợp qua OpenAI-compatible endpoint",
          sortOrder: 1,
        },
      ],
    },
    {
      name: "Kimi",
      slug: "kimi",
      color: "#ec4899",
      badgeText: "KIM",
      sortOrder: 9,
      products: [
        {
          name: "Kimi AI Plus / Coding | 1 Tháng",
          price: 210000,
          originalPrice: 380000,
          stockStatus: "IN_STOCK",
          stockCount: 11,
          warranty: "Bảo hành 30 ngày",
          badge: "",
          features:
            "Context dài đọc tài liệu & codebase lớn\nHỗ trợ Kimi CLI và web chat\nTài khoản riêng bảo mật",
          sortOrder: 1,
        },
      ],
    },
    {
      name: "Grok",
      slug: "grok",
      color: "#94a3b8",
      badgeText: "GRK",
      sortOrder: 10,
      products: [
        {
          name: "SuperGrok / X Premium+ | 1 Tháng",
          price: 380000,
          originalPrice: 700000,
          stockStatus: "IN_STOCK",
          stockCount: 7,
          warranty: "Bảo hành 30 ngày",
          badge: "",
          features:
            "Dùng Grok mới nhất không giới hạn cơ bản\nHỗ trợ DeepSearch & tạo ảnh nhanh\nTư vấn kích hoạt trên acc riêng",
          sortOrder: 1,
        },
      ],
    },
  ];

  for (const b of brandsData) {
    const brand = await prisma.brand.create({
      data: {
        categoryId: aiAgent.id,
        name: b.name,
        slug: b.slug,
        color: b.color,
        badgeText: b.badgeText,
        sortOrder: b.sortOrder,
        isVisible: true,
      },
    });

    for (const p of b.products) {
      await prisma.product.create({
        data: {
          brandId: brand.id,
          name: p.name,
          price: p.price,
          originalPrice: p.originalPrice,
          stockStatus: p.stockStatus,
          stockCount: p.stockCount,
          warranty: p.warranty,
          badge: p.badge,
          features: p.features,
          sortOrder: p.sortOrder,
          isVisible: true,
        },
      });
    }
  }

  await seedSocialCategories();
  console.log("Seeded AI Store database successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
