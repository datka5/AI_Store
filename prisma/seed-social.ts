import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedProductInput = {
  name: string;
  subGroup?: string;
  pricingMode?: "FIXED" | "PER_1K" | "CONTACT";
  minQty?: number;
  maxQty?: number;
  price: number;
  originalPrice?: number | null;
  stockStatus?: "IN_STOCK" | "OUT_OF_STOCK" | "CONTACT";
  stockCount?: number | null;
  badge?: string;
  warranty?: string;
  features?: string;
  metadata?: Record<string, unknown>;
};

type SeedBrandInput = {
  name: string;
  slug: string;
  color: string;
  badgeText: string;
  logoUrl?: string;
  products: SeedProductInput[];
};

function makeTikTokSvgPreview(title: string, niche: string, handle: string, followers: number, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b1324"/>
        <stop offset="100%" stop-color="#131f3a"/>
      </linearGradient>
    </defs>
    <rect width="420" height="300" fill="url(#bg)"/>
    <circle cx="350" cy="50" r="90" fill="${accent}" fill-opacity="0.16"/>
    <circle cx="65" cy="250" r="70" fill="#06b6d4" fill-opacity="0.12"/>
    <rect x="24" y="24" width="372" height="252" rx="16" fill="#0f172a" fill-opacity="0.72" stroke="#334155" stroke-width="1"/>
    <circle cx="72" cy="82" r="28" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="2"/>
    <text x="72" y="89" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="18" font-weight="bold">TT</text>
    <text x="116" y="76" fill="#f8fafc" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${title.slice(0, 26)}</text>
    <text x="116" y="98" fill="#94a3b8" font-family="Arial, sans-serif" font-size="13">${handle} • ${niche}</text>
    <rect x="38" y="132" width="108" height="118" rx="10" fill="#1e293b"/>
    <rect x="156" y="132" width="108" height="118" rx="10" fill="#1e293b"/>
    <rect x="274" y="132" width="108" height="118" rx="10" fill="#1e293b"/>
    <polygon points="84,180 84,202 102,191" fill="#ffffff" fill-opacity="0.8"/>
    <polygon points="202,180 202,202 220,191" fill="#ffffff" fill-opacity="0.8"/>
    <polygon points="320,180 320,202 338,191" fill="#ffffff" fill-opacity="0.8"/>
    <text x="92" y="232" text-anchor="middle" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="11">${followers.toLocaleString("vi-VN")} FL</text>
    <text x="210" y="232" text-anchor="middle" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="11">Video thật</text>
    <text x="328" y="232" text-anchor="middle" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="11">Sẵn giao</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function upsertCategoryWithBrands(
  categoryData: {
    name: string;
    slug: string;
    groupName: string;
    layoutType: string;
    icon: string;
    description: string;
    sortOrder: number;
    isVisible: boolean;
  },
  brands: SeedBrandInput[]
) {
  const category = await prisma.category.upsert({
    where: { slug: categoryData.slug },
    update: {
      name: categoryData.name,
      groupName: categoryData.groupName,
      layoutType: categoryData.layoutType,
      icon: categoryData.icon,
      description: categoryData.description,
      sortOrder: categoryData.sortOrder,
      isVisible: categoryData.isVisible,
    },
    create: categoryData,
  });

  for (let bIdx = 0; bIdx < brands.length; bIdx += 1) {
    const b = brands[bIdx];
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {
        categoryId: category.id,
        name: b.name,
        color: b.color,
        badgeText: b.badgeText,
        logoUrl: b.logoUrl ?? "",
        sortOrder: bIdx + 1,
        isVisible: true,
      },
      create: {
        categoryId: category.id,
        name: b.name,
        slug: b.slug,
        color: b.color,
        badgeText: b.badgeText,
        logoUrl: b.logoUrl ?? "",
        sortOrder: bIdx + 1,
        isVisible: true,
      },
    });

    const existingCount = await prisma.product.count({
      where: { brandId: brand.id },
    });
    if (existingCount === 0) {
      for (let pIdx = 0; pIdx < b.products.length; pIdx += 1) {
        const p = b.products[pIdx];
        await prisma.product.create({
          data: {
            brandId: brand.id,
            name: p.name,
            subGroup: p.subGroup ?? "",
            pricingMode: p.pricingMode ?? "FIXED",
            minQty: p.minQty ?? 1,
            maxQty: p.maxQty ?? 100000,
            metadata: p.metadata ? JSON.stringify(p.metadata) : "",
            price: p.price,
            originalPrice: p.originalPrice ?? null,
            stockStatus: p.stockStatus ?? "IN_STOCK",
            stockCount: p.stockCount ?? null,
            badge: p.badge ?? "",
            warranty: p.warranty ?? "",
            features: p.features ?? "",
            sortOrder: pIdx + 1,
            isVisible: true,
          },
        });
      }
    }
  }
}

export async function seedSocialCategories() {
  // Keep AI Agent cleanly at top of AI & LẬP TRÌNH
  await prisma.category.updateMany({
    where: { slug: "ai-agent" },
    data: {
      groupName: "AI & LẬP TRÌNH",
      layoutType: "DEFAULT",
      sortOrder: 1,
      isVisible: true,
    },
  });

  // Hide old generic placeholder if unused
  await prisma.category.updateMany({
    where: { slug: "mang-xa-hoi" },
    data: { isVisible: false },
  });

  // 1. TĂNG TƯƠNG TÁC (SMM)
  await upsertCategoryWithBrands(
    {
      name: "Tăng Tương Tác",
      slug: "tang-tuong-tac",
      groupName: "MẠNG XÃ HỘI",
      layoutType: "SMM",
      icon: "ThumbsUp",
      description: "Chọn nền tảng rồi chọn loại tương tác (Like, Follow, View, Comment...).",
      sortOrder: 2,
      isVisible: true,
    },
    [
      {
        name: "Facebook",
        slug: "smm-facebook",
        color: "#1877F2",
        badgeText: "FB",
        products: [
          {
            name: "Tăng Like & Cảm Xúc Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 50,
            maxQty: 100000,
            price: 12000,
            badge: "Hot",
            warranty: "Lên nhanh sau 1-5 phút",
            features: "Nick Việt thật đang hoạt động\nHỗ trợ bài viết công khai, ảnh, video",
            metadata: { serverCount: 15 },
          },
          {
            name: "Tăng Cảm Xúc Hỗn Hợp",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 50,
            maxQty: 100000,
            price: 13000,
            badge: "Hot,Mới",
            warranty: "Lên đều tự nhiên",
            features: "Tùy chọn Tim, Haha, Wow, Thương thương\nKhông tụt",
            metadata: { serverCount: 27 },
          },
          {
            name: "Tăng Like & Cảm Xúc Bình Luận",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 50,
            maxQty: 50000,
            price: 22000,
            features: "Đẩy top bình luận bài viết\nLấy ID bình luận trực tiếp",
            metadata: { serverCount: 14 },
          },
          {
            name: "Tăng Bình Luận Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 10,
            maxQty: 10000,
            price: 89000,
            features: "Tự soạn nội dung bình luận theo dòng\nTạo hiệu ứng seeding tự nhiên",
            metadata: { serverCount: 5 },
          },
          {
            name: "Tăng Theo Dõi Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 11000,
            badge: "Hot",
            warranty: "Bảo hành 30 ngày",
            features: "Tăng follow trang cá nhân bật theo dõi công khai\nTốc độ ổn định",
            metadata: { serverCount: 4 },
          },
          {
            name: "Tăng Like Page Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 45000,
            warranty: "Bảo hành 30 ngày",
            features: "Tăng Like + Follow Fanpage chuẩn Việt\nTăng uy tín bán hàng",
            metadata: { serverCount: 4 },
          },
          {
            name: "Tăng Chia Sẻ Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 50,
            maxQty: 20000,
            price: 36000,
            features: "Chia sẻ bài viết công khai lên tường người dùng\nKéo đề xuất tốt",
            metadata: { serverCount: 3 },
          },
          {
            name: "Tăng Like & Cảm Xúc Ngoại Sale",
            subGroup: "Dịch Vụ Ngoại",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 200000,
            price: 4000,
            features: "Giá siêu rẻ tối ưu số lượng lớn\nLên nhanh tức thì",
            metadata: { serverCount: 30 },
          },
          {
            name: "Tăng Theo Dõi Ngoại [Giá Rẻ]",
            subGroup: "Dịch Vụ Ngoại",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 200000,
            price: 6000,
            features: "Phù hợp làm đẹp profile, tăng độ trust\nKhông cần mật khẩu",
            metadata: { serverCount: 11 },
          },
          {
            name: "Tăng Like Page Ngoại",
            subGroup: "Dịch Vụ Ngoại",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 13000,
            badge: "Hot",
            features: "Bảo hành tụt trong 30 ngày\nHỗ trợ mọi Fanpage",
            metadata: { serverCount: 6 },
          },
          {
            name: "Tăng View Reel, Video | Theo Thời Gian",
            subGroup: "Mắt Live - View Video/Reel",
            pricingMode: "PER_1K",
            minQty: 500,
            maxQty: 1000000,
            price: 4000,
            features: "Đẩy đề xuất Reels & Video watch\nLên cực nhanh",
            metadata: { serverCount: 16 },
          },
          {
            name: "Tăng Mắt Livestream Facebook",
            subGroup: "Mắt Live - View Video/Reel",
            pricingMode: "PER_1K",
            minQty: 50,
            maxQty: 50000,
            price: 15000,
            features: "Ổn định mắt xem suốt buổi live\nGhi chú thời lượng live (30p/60p)",
            metadata: { serverCount: 59 },
          },
        ],
      },
      {
        name: "TikTok",
        slug: "smm-tiktok",
        color: "#e2e8f0",
        badgeText: "TT",
        products: [
          {
            name: "Tăng Tim TikTok Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 16000,
            badge: "Hot",
            features: "Nick TikTok Việt Nam thật\nLên nhanh giữ tương tác",
            metadata: { serverCount: 4 },
          },
          {
            name: "Tăng Theo Dõi TikTok Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 38000,
            badge: "Hot",
            warranty: "Bảo hành 30 ngày",
            features: "Đủ điều kiện bật Live & TikTok Shop\nFollow Việt ổn định",
            metadata: { serverCount: 5 },
          },
          {
            name: "Tăng Bình Luận TikTok Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 10,
            maxQty: 5000,
            price: 129000,
            badge: "Mới",
            features: "Bình luận tùy chỉnh theo nội dung bạn nhập",
            metadata: { serverCount: 3 },
          },
          {
            name: "Tăng Chia Sẻ TikTok Việt Nam",
            subGroup: "Dịch Vụ Việt Nam",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 20000,
            features: "Kéo xu hướng video ngắn hiệu quả",
            metadata: { serverCount: 2 },
          },
          {
            name: "Tăng Tim TikTok Ngoại [Giá Rẻ]",
            subGroup: "Dịch Vụ Ngoại",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 500000,
            price: 23000,
            features: "Giá tiết kiệm cho chiến dịch lớn\nTốc độ cao",
            metadata: { serverCount: 10 },
          },
          {
            name: "Tăng Tim TikTok Kèm View",
            subGroup: "Dịch Vụ Ngoại",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 200000,
            price: 30000,
            badge: "Hot",
            features: "Tự động cộng thêm view thật tỷ lệ cân đối",
            metadata: { serverCount: 6 },
          },
          {
            name: "Tăng Theo Dõi TikTok Ngoại [Giá Rẻ]",
            subGroup: "Dịch Vụ Ngoại",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 36000,
            features: "Lên nhanh sau khi đặt đơn",
            metadata: { serverCount: 7 },
          },
          {
            name: "Tăng View Video TikTok",
            subGroup: "View & Mắt Live",
            pricingMode: "PER_1K",
            minQty: 1000,
            maxQty: 1000000,
            price: 3000,
            badge: "Hot",
            features: "Tăng view cực nhanh đẩy đề xuất",
            metadata: { serverCount: 12 },
          },
        ],
      },
      {
        name: "Instagram",
        slug: "smm-instagram",
        color: "#E4405F",
        badgeText: "IG",
        products: [
          {
            name: "Tăng Tim Bài Viết Instagram",
            subGroup: "Tương tác Instagram",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 15000,
            badge: "Hot",
            features: "Lên nhanh sau 1 phút",
            metadata: { serverCount: 8 },
          },
          {
            name: "Tăng Follow Instagram",
            subGroup: "Tương tác Instagram",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 32000,
            warranty: "Bảo hành 30 ngày",
            features: "Tài khoản avatar đầy đủ",
            metadata: { serverCount: 10 },
          },
          {
            name: "Tăng View Reels Instagram",
            subGroup: "Tương tác Instagram",
            pricingMode: "PER_1K",
            minQty: 500,
            maxQty: 500000,
            price: 5000,
            features: "Tăng lượt xem thước phim Reels",
            metadata: { serverCount: 6 },
          },
        ],
      },
      {
        name: "YouTube",
        slug: "smm-youtube",
        color: "#FF0000",
        badgeText: "YT",
        products: [
          {
            name: "Tăng View YouTube Ổn Định",
            subGroup: "Kênh & Video YouTube",
            pricingMode: "PER_1K",
            minQty: 500,
            maxQty: 500000,
            price: 39000,
            badge: "Hot",
            warranty: "Bảo hành 30 ngày",
            features: "View chất lượng cao không tụt",
            metadata: { serverCount: 9 },
          },
          {
            name: "Tăng Subscriber Kênh YouTube",
            subGroup: "Kênh & Video YouTube",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 20000,
            price: 250000,
            warranty: "Bảo hành 30 ngày",
            features: "Lên tự nhiên giúp đủ điều kiện BKT",
            metadata: { serverCount: 4 },
          },
          {
            name: "Tăng Like Video YouTube",
            subGroup: "Kênh & Video YouTube",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 28000,
            features: "Tăng độ uy tín video & Shorts",
            metadata: { serverCount: 5 },
          },
        ],
      },
      {
        name: "Telegram",
        slug: "smm-telegram",
        color: "#229ED9",
        badgeText: "TG",
        products: [
          {
            name: "Tăng Member Channel / Group Telegram",
            subGroup: "Telegram Services",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 100000,
            price: 34000,
            badge: "Hot",
            features: "Hỗ trợ kênh & nhóm công khai",
            metadata: { serverCount: 8 },
          },
          {
            name: "Tăng View Bài Viết Telegram",
            subGroup: "Telegram Services",
            pricingMode: "PER_1K",
            minQty: 500,
            maxQty: 500000,
            price: 4000,
            features: "Tăng mắt đọc bài viết tức thì",
            metadata: { serverCount: 6 },
          },
        ],
      },
      {
        name: "Twitter",
        slug: "smm-twitter",
        color: "#94a3b8",
        badgeText: "X",
        products: [
          {
            name: "Tăng Follow X / Twitter",
            subGroup: "X (Twitter)",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 48000,
            features: "Tài khoản quốc tế có avatar",
            metadata: { serverCount: 5 },
          },
          {
            name: "Tăng Like & Retweet X",
            subGroup: "X (Twitter)",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 26000,
            features: "Tương tác bài đăng nhanh",
            metadata: { serverCount: 4 },
          },
        ],
      },
      {
        name: "Shopee",
        slug: "smm-shopee",
        color: "#EE4D2D",
        badgeText: "SHP",
        products: [
          {
            name: "Tăng Follow Gian Hàng Shopee",
            subGroup: "Thương mại điện tử",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 35000,
            badge: "Hot",
            features: "Tăng uy tín gian hàng mới mở",
            metadata: { serverCount: 3 },
          },
          {
            name: "Tăng Tim Sản Phẩm Shopee",
            subGroup: "Thương mại điện tử",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 29000,
            features: "Đẩy độ tin cậy sản phẩm",
            metadata: { serverCount: 2 },
          },
        ],
      },
      {
        name: "Threads",
        slug: "smm-threads",
        color: "#e2e8f0",
        badgeText: "THR",
        products: [
          {
            name: "Tăng Follow Threads",
            subGroup: "Threads",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 36000,
            features: "Lên đều an toàn tài khoản",
            metadata: { serverCount: 4 },
          },
          {
            name: "Tăng Tim Bài Viết Threads",
            subGroup: "Threads",
            pricingMode: "PER_1K",
            minQty: 100,
            maxQty: 50000,
            price: 24000,
            features: "Tương tác nhanh",
            metadata: { serverCount: 4 },
          },
        ],
      },
    ]
  );

  // 2. AUTO MXH (SERVICE_CARDS)
  await upsertCategoryWithBrands(
    {
      name: "Auto MXH",
      slug: "auto-mxh",
      groupName: "MẠNG XÃ HỘI",
      layoutType: "SERVICE_CARDS",
      icon: "Zap",
      description:
        "Mở khóa, lấy lại tài khoản bị hack, lên tick xanh và xử lý kháng nghị tài khoản trên các nền tảng mạng xã hội.",
      sortOrder: 3,
      isVisible: true,
    },
    [
      {
        name: "Facebook",
        slug: "auto-facebook",
        color: "#1877F2",
        badgeText: "FB",
        products: [
          { name: "KHÔI PHỤC TÀI KHOẢN FACEBOOK BỊ HACK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT", badge: "Hỗ trợ 24/7" },
          { name: "XÁC MINH BẢO VỆ TÀI KHOẢN FACEBOOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TƯƠNG TÁC BẠN BÈ FACEBOOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TUT & TRICK FACEBOOK – HƯỚNG DẪN CHI TIẾT", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TICK XANH FACEBOOK ( NEW PROFILE )", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT", badge: "Hot" },
          { name: "XỬ LÝ BẢN QUYỀN & GIẢ MẠO FACEBOOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TICK XANH FACEBOOK ( CHÍNH CHỦ )", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "MỞ KHÓA FACEBOOK ( 180 NGÀY, VÔ HIỆU HÓA ,...)", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT", badge: "Tỷ lệ cao" },
          { name: "KHÁNG FANPAGE DIE / HỦY ĐĂNG", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TICK XANH FANPAGE", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "MỞ KHÓA NỀN TẢNG CƠ BẢN ( 2FA, XÁC MINH...)", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TRIỂN KHAI CHIẾN DỊCH QUẢNG CÁO", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
        ],
      },
      {
        name: "TikTok",
        slug: "auto-tiktok",
        color: "#e2e8f0",
        badgeText: "TT",
        products: [
          { name: "XỬ LÝ VI PHẠM & KHÁNG TÀI KHOẢN TIKTOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "MỞ KHÓA TÀI KHOẢN TIKTOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT", badge: "Hot" },
          { name: "KHÁNG VIDEO TIKTOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "KHÁNG LIVESTREAM TIKTOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TUT & TRICK TIKTOK – HƯỚNG DẪN CHI TIẾT", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "DỊCH VỤ LÊN TÀI KHOẢN TIKTOK CÔNG TY", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TICK XANH TIKTOK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TRIỂN KHAI CHIẾN DỊCH QUẢNG CÁO", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
        ],
      },
      {
        name: "Instagram",
        slug: "auto-instagram",
        color: "#E4405F",
        badgeText: "IG",
        products: [
          { name: "TICK XANH INSTAGRAM", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "MỞ KHÓA INSTAGRAM", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "TUT & TRICK INSTAGRAM – HƯỚNG DẪN CHI TIẾT", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
          { name: "KHÔI PHỤC TÀI KHOẢN INSTAGRAM BỊ HACK", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
        ],
      },
      {
        name: "X Twitter",
        slug: "auto-twitter",
        color: "#94a3b8",
        badgeText: "X",
        products: [
          { name: "LIÊN HỆ ADMIN", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
        ],
      },
      {
        name: "YouTube",
        slug: "auto-youtube",
        color: "#FF0000",
        badgeText: "YT",
        products: [
          { name: "KHÁNG KÊNH & HỖ TRỢ BẬT KIẾM TIỀN YOUTUBE", pricingMode: "CONTACT", price: 0, stockStatus: "CONTACT" },
        ],
      },
    ]
  );

  // 3. KÊNH TIKTOK (TIKTOK_SHOP)
  const tiktokChannels: SeedProductInput[] = [
    {
      name: "Kênh Ẩn Shop",
      subGroup: "Xoá video",
      pricingMode: "FIXED",
      price: 420000,
      stockCount: 1,
      warranty: "Bao đổi thông tin chính chủ 100%",
      features: "Kênh sạch gậy cộng đồng\nGiao đủ mail gốc + hướng dẫn đổi pass",
      metadata: {
        handle: "@vant***",
        followers: 1017,
        likes: 25,
        shopStatus: "Lỗi",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Kênh Ẩn Shop", "Xoá video", "@vant***", 1017, "#3b82f6")],
      },
    },
    {
      name: "Kênh Nhỏ Full Chức Năng",
      subGroup: "Game",
      pricingMode: "FIXED",
      price: 437000,
      stockCount: 1,
      warranty: "Bao đổi thông tin chính chủ 100%",
      features: "Tương tác tự nhiên tệp Game\nMở sẵn TikTok Shop & LIVE mượt",
      metadata: {
        handle: "@8283***",
        followers: 3692,
        likes: 350,
        shopStatus: "Mở",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Kênh Nhỏ Full Chức Năng", "Game", "@8283***", 3692, "#10b981")],
      },
    },
    {
      name: "Chủ đề Content",
      subGroup: "Đời sống",
      pricingMode: "FIXED",
      price: 450000,
      originalPrice: 950000,
      stockCount: 1,
      badge: "-53%",
      warranty: "Bao đổi thông tin chính chủ 100%",
      features: "Kênh tương tác cao sẵn tệp Đời sống\nHỗ trợ LIVE ổn định",
      metadata: {
        handle: "@hi2.***",
        followers: 2047,
        likes: 7044,
        shopStatus: "Không có",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Chủ đề Content", "Đời sống", "@hi2.***", 2047, "#f43f5e")],
      },
    },
    {
      name: "Chủ Đề Cá Nhân Nam",
      subGroup: "Cá Nhân",
      pricingMode: "FIXED",
      price: 452000,
      stockCount: 1,
      warranty: "Bao đổi thông tin chính chủ 100%",
      features: "Tệp người xem trẻ trung\nLIVE bình thường, không vi phạm",
      metadata: {
        handle: "@quo***",
        followers: 1042,
        likes: 6812,
        shopStatus: "Lỗi",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Chủ Đề Cá Nhân Nam", "Cá Nhân", "@quo***", 1042, "#8b5cf6")],
      },
    },
    {
      name: "Kênh Nhỏ Full Chức Năng",
      subGroup: "Content",
      pricingMode: "FIXED",
      price: 452000,
      stockCount: 1,
      warranty: "Bao đổi thông tin chính chủ 100%",
      features: "Đã mở TikTok Shop tiếp thị liên kết\nSẵn giỏ hàng gắn link bán ngay",
      metadata: {
        handle: "@mo.c***",
        followers: 1011,
        likes: 4166,
        shopStatus: "Mở",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Kênh Full Chức Năng", "Content", "@mo.c***", 1011, "#06b6d4")],
      },
    },
    {
      name: "Kênh US Chuẩn Khu Vực Hoa Kỳ",
      subGroup: "Kênh US",
      pricingMode: "FIXED",
      price: 890000,
      originalPrice: 1200000,
      stockCount: 1,
      badge: "-26%",
      warranty: "Bảo hành login lần đầu & mail gốc",
      features: "Kênh reg US sạch 100%, phù hợp làm Creativity / Shop US\nĐã có 5.4K follow thật",
      metadata: {
        handle: "@us.d***",
        followers: 5420,
        likes: 18900,
        shopStatus: "Mở",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Kênh US Hoa Kỳ", "Kênh US", "@us.d***", 5420, "#6366f1")],
      },
    },
    {
      name: "Kênh Idol Nhảy & Giải Trí 12K FL",
      subGroup: "Idol",
      pricingMode: "FIXED",
      price: 1350000,
      stockCount: 1,
      warranty: "Bao đổi thông tin chính chủ",
      features: "Follow thật 100%, mở full tính năng kiếm tiền & LIVE PK",
      metadata: {
        handle: "@idol***",
        followers: 12400,
        likes: 85300,
        shopStatus: "Mở",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Kênh Idol 12K", "Idol", "@idol***", 12400, "#ec4899")],
      },
    },
    {
      name: "Kênh Âm Nhạc & Remix Chill",
      subGroup: "Âm nhạc",
      pricingMode: "FIXED",
      price: 680000,
      stockCount: 1,
      warranty: "Bao đổi thông tin chính chủ",
      features: "Tệp nghe nhạc cực dễ chuyển đổi\nSẵn LIVE không gậy",
      metadata: {
        handle: "@beat***",
        followers: 4280,
        likes: 21400,
        shopStatus: "Không có",
        liveStatus: "Bình thường",
        images: [makeTikTokSvgPreview("Kênh Âm Nhạc 4K", "Âm nhạc", "@beat***", 4280, "#f59e0b")],
      },
    },
  ];

  await upsertCategoryWithBrands(
    {
      name: "Kênh TikTok",
      slug: "kenh-tiktok",
      groupName: "MẠNG XÃ HỘI",
      layoutType: "TIKTOK_SHOP",
      icon: "Music",
      description:
        "Mua kênh TikTok theo chủ đề, đầy đủ thông số Follow, Tim, trạng thái Shop & LIVE minh bạch.",
      sortOrder: 4,
      isVisible: true,
    },
    [
      {
        name: "Kho Kênh TikTok",
        slug: "kho-kenh-tiktok",
        color: "#06b6d4",
        badgeText: "TT",
        products: tiktokChannels,
      },
    ]
  );

  console.log("Seeded Tăng Tương Tác, Auto MXH, and Kênh TikTok successfully!");
}

if (require.main === module) {
  seedSocialCategories()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
