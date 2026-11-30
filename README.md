# AI Store — Bảng báo giá tài khoản AI & Dịch vụ số

Website bảng báo giá dịch vụ số xây dựng bằng **Next.js (App Router) + Tailwind CSS + Prisma + MySQL (Docker)**.

## Tính năng chính
- **Giao diện Dark Mode hiện đại**: Sidebar phân nhóm dịch vụ, thẻ sản phẩm rõ giá bán, giá gốc, `% giảm giá`, trạng thái tồn kho, bảo hành và tính năng chi tiết.
- **Tìm kiếm nhanh (`Ctrl + K`) & Lọc theo hãng**: Đếm số lượng gói theo từng hãng (*ChatGPT, Codex AI, Claude Max, Gemini Pro, Cursor AI Pro, Deepseek, Gemini, GLM, Kimi, Grok...*).
- **Tiện ích chốt đơn nhanh**: Nút **Copy đơn** (sao chép tên gói + giá vào clipboard) và nút **Đặt mua** dẫn sang Zalo / Telegram / Facebook.
- **Trang Quản trị (`/admin`)**: Đăng nhập bảo mật bằng mật khẩu để thêm/sửa/xóa **Danh mục**, **Thương hiệu**, **Gói sản phẩm**, bật/tắt ẩn hiện danh mục mở rộng (*VPS, Proxy, Mạng xã hội...*) và cập nhật thông tin liên hệ.

## Hướng dẫn khởi chạy

1. **Khởi động MySQL bằng Docker:**
   ```bash
   docker compose up -d
   ```

2. **Đồng bộ bảng dữ liệu & nạp dữ liệu mẫu:**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

3. **Chạy website:**
   ```bash
   npm run dev
   ```
   - Trang bảng giá: `http://localhost:3000`
   - Trang quản trị: `http://localhost:3000/admin` (mật khẩu mặc định trong `.env`: `admin123`)

4. **Test bấm nút Duyệt / Hủy nạp tiền trên Bot Telegram (Localhost):**
   Mở thêm 1 tab terminal song song với `npm run dev` và chạy:
   ```bash
   npm run tg:poll
   ```
   *(Lưu ý: Trên môi trường `http://localhost`, Telegram không tự gọi Webhook vào máy cá nhân được nên cần chạy `npm run tg:poll` song song để lắng nghe nút bấm. Khi deploy lên HTTPS thật như Vercel, chỉ cần vào `/admin` → **Cấu hình & Bot** bấm **Bật nút duyệt nạp qua Telegram (Webhook HTTPS)** là không cần chạy lệnh này nữa.)*
