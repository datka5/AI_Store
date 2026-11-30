"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BellRing,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  ShieldOff,
  Sparkles,
  Tag,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  Wallet,
  X,
} from "lucide-react";
import { AdminModal } from "@/components/AdminModal";
import { AdminOverview } from "@/components/AdminOverview";
import { BrandMark } from "@/components/BrandMark";
import { UserAvatar, VerifiedBadge } from "@/components/UserAvatar";
import { calcDiscountPercent, formatVnd } from "@/lib/format";
import { VIET_BANKS } from "@/lib/vietqr";
import type {
  BrandDTO,
  CategoryDTO,
  DepositRequestDTO,
  OrderDTO,
  ProductDTO,
  ShopConfigDTO,
  UserDTO,
} from "@/types/store";

interface AdminClientProps {
  initialAuthenticated: boolean;
  initialConfig: ShopConfigDTO;
  initialCategories: CategoryDTO[];
  initialUsers?: UserDTO[];
  initialOrders?: OrderDTO[];
  initialDeposits?: DepositRequestDTO[];
  currentUserId?: number | null;
}

type AdminTab =
  | "overview"
  | "orders"
  | "deposits"
  | "products"
  | "catalog"
  | "users"
  | "settings";

const TAB_META: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Tổng quan hệ thống",
    subtitle: "Theo dõi doanh thu, đơn chờ giao và hiệu suất kho dịch vụ",
  },
  orders: {
    title: "Quản lý Đơn hàng",
    subtitle: "Xử lý đơn thanh toán ví, gửi tài khoản và hoàn tiền",
  },
  deposits: {
    title: "Quản lý Lệnh nạp VietQR",
    subtitle: "Duyệt nạp tiền thủ công 1 chạm và theo dõi webhook tự động",
  },
  products: {
    title: "Sản phẩm & Bảng giá",
    subtitle: "Thêm, sửa giá bán, tồn kho và chính sách bảo hành",
  },
  catalog: {
    title: "Danh mục & Thương hiệu",
    subtitle: "Bật/tắt danh mục mở rộng trên Sidebar và quản lý hãng AI",
  },
  users: {
    title: "Quản lý Người dùng",
    subtitle: "Cấp Tick xanh, cộng số dư ví, phân quyền và khóa tài khoản",
  },
  settings: {
    title: "Cấu hình Shop, VietQR & Bot",
    subtitle: "Thông tin liên hệ, tài khoản ngân hàng VietQR, Webhook và Telegram Bot",
  },
};

export function AdminClient({
  initialAuthenticated,
  initialConfig,
  initialCategories,
  initialUsers = [],
  initialOrders = [],
  initialDeposits = [],
  currentUserId = null,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [config, setConfig] = useState<ShopConfigDTO>(initialConfig);
  const [categories, setCategories] = useState<CategoryDTO[]>(initialCategories);
  const [users, setUsers] = useState<UserDTO[]>(initialUsers);
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);
  const [deposits, setDeposits] = useState<DepositRequestDTO[]>(initialDeposits);
  const [depositSearch, setDepositSearch] = useState("");
  const [depositStatusFilter, setDepositStatusFilter] = useState("all");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [filterBrandId, setFilterBrandId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");

  // Modals
  const [editingOrder, setEditingOrder] = useState<OrderDTO | null>(null);
  const [orderForm, setOrderForm] = useState({
    status: "COMPLETED",
    deliveryInfo: "",
  });

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [productForm, setProductForm] = useState({
    brandId: "",
    name: "",
    subGroup: "",
    pricingMode: "FIXED",
    minQty: "1",
    maxQty: "100000",
    metadata: "",
    price: "",
    originalPrice: "",
    stockStatus: "IN_STOCK",
    stockCount: "",
    warranty: "",
    badge: "",
    features: "",
    sortOrder: "0",
    isVisible: true,
  });

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryDTO | null>(null);
  const [catForm, setCatForm] = useState({
    name: "",
    groupName: "AI & LẬP TRÌNH",
    layoutType: "DEFAULT",
    icon: "Bot",
    description: "",
    sortOrder: "0",
    isVisible: true,
  });

  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandDTO | null>(null);
  const [brandForm, setBrandForm] = useState({
    categoryId: "",
    name: "",
    color: "#3b82f6",
    badgeText: "",
    logoUrl: "",
    sortOrder: "0",
    isVisible: true,
  });

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDTO | null>(null);
  const [userForm, setUserForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "user",
    status: "active",
    balance: "0",
    isVerified: false,
    phone: "",
    note: "",
  });

  const [tgBusy, setTgBusy] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);

  function showToast(text: string, type: "ok" | "err" = "ok") {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3200);
  }

  async function refreshAll() {
    setLoading(true);
    try {
      const [storeRes, usersRes, ordersRes, depositsRes] = await Promise.all([
        fetch("/api/store?all=1", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/orders", { cache: "no-store" }),
        fetch("/api/admin/deposits", { cache: "no-store" }),
      ]);
      if (storeRes.ok) {
        const data = await storeRes.json();
        setConfig(data.config);
        setCategories(data.categories);
      }
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData.users || []);
      }
      if (ordersRes.ok) {
        const oData = await ordersRes.json();
        setOrders(oData.orders || []);
      }
      if (depositsRes.ok) {
        const dData = await depositsRes.json();
        setDeposits(dData.deposits || []);
      }
    } catch {
      showToast("Không thể làm mới dữ liệu", "err");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setLoginError(data.error || "Đăng nhập thất bại");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await refreshAll();
    } catch {
      setLoginError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
  }

  const allBrands = useMemo(() => {
    const list: Array<BrandDTO & { categoryName: string }> = [];
    for (const c of categories) {
      for (const b of c.brands) list.push({ ...b, categoryName: c.name });
    }
    return list;
  }, [categories]);

  const allProducts = useMemo(() => {
    const list: Array<ProductDTO & { brand: BrandDTO; categoryName: string }> =
      [];
    for (const c of categories) {
      for (const b of c.brands) {
        for (const p of b.products) {
          list.push({ ...p, brand: b, categoryName: c.name });
        }
      }
    }
    return list;
  }, [categories]);

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "PENDING").length,
    [orders]
  );

  const pendingDepositsCount = useMemo(
    () => deposits.filter((d) => d.status === "PENDING").length,
    [deposits]
  );

  const filteredDeposits = useMemo(() => {
    const q = depositSearch.trim().toLowerCase();
    return deposits.filter((d) => {
      if (depositStatusFilter !== "all" && d.status !== depositStatusFilter) {
        return false;
      }
      if (!q) return true;
      return `${d.depositCode} ${d.username ?? ""} ${d.userEmail ?? ""} ${d.bankReference}`
        .toLowerCase()
        .includes(q);
    });
  }, [deposits, depositSearch, depositStatusFilter]);

  async function processDeposit(id: number, action: "APPROVE" | "CANCEL") {
    const msg =
      action === "APPROVE"
        ? "Xác nhận DUYỆT lệnh nạp này và cộng tiền vào ví khách?"
        : "Hủy lệnh nạp tiền này?";
    if (!confirm(msg)) return;
    await mutateJson(
      `/api/admin/deposits/${id}`,
      "PATCH",
      { action },
      action === "APPROVE" ? "Đã duyệt & cộng số dư ví!" : "Đã hủy lệnh nạp"
    );
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (filterBrandId !== "all" && String(p.brandId) !== filterBrandId) {
        return false;
      }
      if (!q) return true;
      return `${p.name} ${p.brand.name} ${p.categoryName} ${p.warranty}`
        .toLowerCase()
        .includes(q);
    });
  }, [allProducts, filterBrandId, searchQuery]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return `${u.username} ${u.email} ${u.phone} ${u.note}`
        .toLowerCase()
        .includes(q);
    });
  }, [users, userSearch, userRoleFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return `${o.orderCode} ${o.username ?? ""} ${o.userEmail ?? ""} ${o.productName} ${o.brandName}`
        .toLowerCase()
        .includes(q);
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // --- Shared mutation helper ---
  async function mutateJson(
    url: string,
    method: string,
    body: unknown,
    successMsg: string
  ): Promise<boolean> {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || "Thao tác thất bại", "err");
      return false;
    }
    await refreshAll();
    showToast(successMsg);
    return true;
  }

  // --- Product Handlers ---
  function openCreateProduct() {
    setEditingProduct(null);
    setProductForm({
      brandId: String(allBrands[0]?.id ?? ""),
      name: "",
      subGroup: "",
      pricingMode: "FIXED",
      minQty: "1",
      maxQty: "100000",
      metadata: "",
      price: "",
      originalPrice: "",
      stockStatus: "IN_STOCK",
      stockCount: "",
      warranty: "Bảo hành 30 ngày",
      badge: "",
      features: "",
      sortOrder: "0",
      isVisible: true,
    });
    setProductModalOpen(true);
  }

  function openEditProduct(p: ProductDTO) {
    setEditingProduct(p);
    setProductForm({
      brandId: String(p.brandId),
      name: p.name,
      subGroup: p.subGroup ?? "",
      pricingMode: p.pricingMode || "FIXED",
      minQty: String(p.minQty ?? 1),
      maxQty: String(p.maxQty ?? 100000),
      metadata: p.metadata ?? "",
      price: String(p.price),
      originalPrice: p.originalPrice !== null ? String(p.originalPrice) : "",
      stockStatus: p.stockStatus,
      stockCount: p.stockCount !== null ? String(p.stockCount) : "",
      warranty: p.warranty,
      badge: p.badge,
      features: p.features,
      sortOrder: String(p.sortOrder),
      isVisible: p.isVisible,
    });
    setProductModalOpen(true);
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const ok = await mutateJson(
      editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products",
      editingProduct ? "PATCH" : "POST",
      {
        brandId: Number(productForm.brandId),
        name: productForm.name,
        subGroup: productForm.subGroup,
        pricingMode: productForm.pricingMode,
        minQty: Number(productForm.minQty) || 1,
        maxQty: Number(productForm.maxQty) || 100000,
        metadata: productForm.metadata,
        price: Number(productForm.price),
        originalPrice:
          productForm.originalPrice === ""
            ? null
            : Number(productForm.originalPrice),
        stockStatus: productForm.stockStatus,
        stockCount:
          productForm.stockCount === "" ? null : Number(productForm.stockCount),
        warranty: productForm.warranty,
        badge: productForm.badge,
        features: productForm.features,
        sortOrder: Number(productForm.sortOrder) || 0,
        isVisible: productForm.isVisible,
      },
      editingProduct ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm mới"
    );
    if (ok) setProductModalOpen(false);
  }

  // --- Category Handlers ---
  function openCreateCategory() {
    setEditingCat(null);
    setCatForm({
      name: "",
      groupName: "DỊCH VỤ KHÁC",
      layoutType: "DEFAULT",
      icon: "Layers",
      description: "",
      sortOrder: String(categories.length + 1),
      isVisible: true,
    });
    setCatModalOpen(true);
  }

  function openEditCategory(c: CategoryDTO) {
    setEditingCat(c);
    setCatForm({
      name: c.name,
      groupName: c.groupName,
      layoutType: c.layoutType || "DEFAULT",
      icon: c.icon,
      description: c.description,
      sortOrder: String(c.sortOrder),
      isVisible: c.isVisible,
    });
    setCatModalOpen(true);
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    const ok = await mutateJson(
      editingCat
        ? `/api/admin/categories/${editingCat.id}`
        : "/api/admin/categories",
      editingCat ? "PATCH" : "POST",
      { ...catForm, sortOrder: Number(catForm.sortOrder) || 0 },
      editingCat ? "Đã cập nhật danh mục" : "Đã thêm danh mục mới"
    );
    if (ok) setCatModalOpen(false);
  }

  // --- Brand Handlers ---
  function openCreateBrand() {
    setEditingBrand(null);
    setBrandForm({
      categoryId: String(categories[0]?.id ?? ""),
      name: "",
      color: "#3b82f6",
      badgeText: "",
      logoUrl: "",
      sortOrder: String(allBrands.length + 1),
      isVisible: true,
    });
    setBrandModalOpen(true);
  }

  function openEditBrand(b: BrandDTO) {
    setEditingBrand(b);
    setBrandForm({
      categoryId: String(b.categoryId),
      name: b.name,
      color: b.color,
      badgeText: b.badgeText,
      logoUrl: b.logoUrl,
      sortOrder: String(b.sortOrder),
      isVisible: b.isVisible,
    });
    setBrandModalOpen(true);
  }

  async function saveBrand(e: React.FormEvent) {
    e.preventDefault();
    const ok = await mutateJson(
      editingBrand ? `/api/admin/brands/${editingBrand.id}` : "/api/admin/brands",
      editingBrand ? "PATCH" : "POST",
      {
        ...brandForm,
        categoryId: Number(brandForm.categoryId),
        sortOrder: Number(brandForm.sortOrder) || 0,
      },
      editingBrand ? "Đã cập nhật thương hiệu" : "Đã thêm thương hiệu"
    );
    if (ok) setBrandModalOpen(false);
  }

  // --- User Handlers ---
  function openCreateUser() {
    setEditingUser(null);
    setUserForm({
      username: "",
      email: "",
      password: "",
      role: "user",
      status: "active",
      balance: "0",
      isVerified: false,
      phone: "",
      note: "",
    });
    setUserModalOpen(true);
  }

  function openEditUser(u: UserDTO) {
    setEditingUser(u);
    setUserForm({
      username: u.username,
      email: u.email,
      password: "",
      role: u.role,
      status: u.status,
      balance: String(u.balance),
      isVerified: u.isVerified,
      phone: u.phone,
      note: u.note,
    });
    setUserModalOpen(true);
  }

  async function saveUser(e: React.FormEvent) {
    e.preventDefault();
    const payload = editingUser
      ? {
          username: userForm.username,
          email: userForm.email,
          role: userForm.role,
          status: userForm.status,
          balance: Number(userForm.balance) || 0,
          isVerified: userForm.isVerified,
          phone: userForm.phone,
          note: userForm.note,
          ...(userForm.password ? { newPassword: userForm.password } : {}),
        }
      : { ...userForm, balance: Number(userForm.balance) || 0 };

    const ok = await mutateJson(
      editingUser ? `/api/admin/users/${editingUser.id}` : "/api/admin/users",
      editingUser ? "PATCH" : "POST",
      payload,
      editingUser ? "Đã cập nhật người dùng" : "Đã tạo tài khoản người dùng"
    );
    if (ok) setUserModalOpen(false);
  }

  // --- Order Handlers ---
  function openEditOrderModal(o: OrderDTO) {
    setEditingOrder(o);
    setOrderForm({ status: o.status, deliveryInfo: o.deliveryInfo });
  }

  async function saveOrderUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingOrder) return;
    const ok = await mutateJson(
      `/api/admin/orders/${editingOrder.id}`,
      "PATCH",
      orderForm,
      "Đã cập nhật đơn hàng"
    );
    if (ok) setEditingOrder(null);
  }

  // --- Config & Telegram Handlers ---
  async function detectTelegramChatId() {
    setTgBusy(true);
    try {
      const res = await fetch("/api/admin/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "detect",
          botToken: config.telegramBotToken || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không lấy được Chat ID", "err");
        return;
      }
      setConfig((c) => ({ ...c, telegramChatId: data.chatId }));
      showToast(`Đã lấy Chat ID: ${data.chatId} (${data.chatLabel})`);
    } catch {
      showToast("Lỗi kết nối Telegram API", "err");
    } finally {
      setTgBusy(false);
    }
  }

  async function testTelegramBot() {
    setTgBusy(true);
    try {
      const res = await fetch("/api/admin/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "test",
          botToken: config.telegramBotToken || "",
          chatId: config.telegramChatId || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gửi test thất bại", "err");
        return;
      }
      showToast("Đã gửi tin nhắn test tới Telegram của bạn!");
    } catch {
      showToast("Lỗi kết nối Telegram API", "err");
    } finally {
      setTgBusy(false);
    }
  }

  async function activateTelegramWebhook() {
    setTgBusy(true);
    try {
      const res = await fetch("/api/admin/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_webhook",
          botToken: config.telegramBotToken || "",
          chatId: config.telegramChatId || "",
          origin: typeof window !== "undefined" ? window.location.origin : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể bật Webhook Telegram", "err");
        return;
      }
      showToast(`Đã bật nút duyệt qua Telegram! (${data.webhookUrl})`);
    } catch {
      showToast("Lỗi kết nối Telegram API", "err");
    } finally {
      setTgBusy(false);
    }
  }

  async function saveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        const updated = await res.json();
        setConfig(updated);
        showToast("Đã lưu thông tin cửa hàng & Telegram Bot");
      } else {
        showToast("Không thể lưu cấu hình", "err");
      }
    } finally {
      setSavingConfig(false);
    }
  }

  // --- Login Gate ---
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060b16] p-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#0b1324] p-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                {config.storeName} Admin
              </h1>
              <p className="text-xs text-slate-400">
                Đăng nhập để quản lý hệ thống
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="adminPassInput"
                className="block text-xs font-medium text-slate-300"
              >
                Mật khẩu quản trị
              </label>
              <input
                id="adminPassInput"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu quản trị..."
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
            {loginError && (
              <p className="text-xs font-medium text-rose-400">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full cursor-pointer rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {loading ? "Đang xác thực..." : "Đăng nhập Admin"}
            </button>
          </form>

          <div className="mt-4 flex flex-col items-center gap-2 border-t border-slate-800/80 pt-4">
            <Link
              href="/login"
              className="text-xs font-medium text-blue-400 hover:underline"
            >
              Đăng nhập bằng Email tại /login
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Quay về bảng giá {config.storeName}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeTone?: "amber" | "slate";
  }> = [
    {
      id: "overview",
      label: "Tổng quan",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "orders",
      label: "Đơn hàng",
      icon: <Receipt className="h-4 w-4" />,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : orders.length,
      badgeTone: pendingOrdersCount > 0 ? "amber" : "slate",
    },
    {
      id: "deposits",
      label: "Nạp tiền VietQR",
      icon: <Wallet className="h-4 w-4" />,
      badge: pendingDepositsCount > 0 ? pendingDepositsCount : deposits.length,
      badgeTone: pendingDepositsCount > 0 ? "amber" : "slate",
    },
    {
      id: "products",
      label: "Sản phẩm & Giá",
      icon: <Package className="h-4 w-4" />,
      badge: allProducts.length,
      badgeTone: "slate",
    },
    {
      id: "catalog",
      label: "Danh mục & Hãng",
      icon: <Tag className="h-4 w-4" />,
      badge: `${categories.length}/${allBrands.length}`,
      badgeTone: "slate",
    },
    {
      id: "users",
      label: "Người dùng",
      icon: <Users className="h-4 w-4" />,
      badge: users.length,
      badgeTone: "slate",
    },
    {
      id: "settings",
      label: "Cấu hình & Bot",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  function renderSidebar() {
    return (
      <div className="flex h-full flex-col justify-between bg-[#080f1e] p-4">
        <div>
          <div className="flex items-center justify-between px-1 pb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-white">
                  {config.storeName}
                </div>
                <div className="text-[11px] font-medium text-blue-400">
                  Admin Console
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Đóng menu"
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Quản trị hệ thống
          </div>

          <nav className="space-y-1" aria-label="Menu quản trị">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    active
                      ? "border border-blue-500/35 bg-blue-600/15 text-blue-200 shadow-sm"
                      : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                        item.badgeTone === "amber"
                          ? "bg-amber-500/20 text-amber-300"
                          : active
                          ? "bg-blue-500/25 text-blue-200"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <Link
            href="/"
            className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-[#0b1324] px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-700 hover:text-white"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5 text-blue-400" />
              Xem trang bán hàng
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl ${
            toast.type === "ok"
              ? "border-emerald-500/40 bg-emerald-950/95 text-emerald-200"
              : "border-rose-500/40 bg-rose-950/95 text-rose-200"
          }`}
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="h-full w-68 border-r border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebar()}
          </div>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-800/80 lg:block">
          {renderSidebar()}
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Top Command Bar */}
          <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#060b16]/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Mở menu điều hướng"
                className="cursor-pointer rounded-xl border border-slate-800 bg-[#0b1324] p-2 text-slate-300 hover:text-white lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-bold text-white sm:text-lg">
                  {TAB_META[tab].title}
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">
                  {TAB_META[tab].subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {pendingOrdersCount > 0 && tab !== "orders" && (
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
                >
                  <BellRing className="h-3.5 w-3.5" />
                  <span>{pendingOrdersCount} đơn chờ giao</span>
                </button>
              )}

              {tab === "products" && (
                <button
                  type="button"
                  onClick={openCreateProduct}
                  disabled={allBrands.length === 0}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm gói</span>
                </button>
              )}

              {tab === "users" && (
                <button
                  type="button"
                  onClick={openCreateUser}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Thêm người dùng</span>
                </button>
              )}

              <button
                type="button"
                onClick={refreshAll}
                disabled={loading}
                aria-label="Làm mới dữ liệu"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0b1324] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-700 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Làm mới</span>
              </button>
            </div>
          </header>

          {/* Content Container */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
            {/* VIEW 1: OVERVIEW */}
            {tab === "overview" && (
              <AdminOverview
                orders={orders}
                users={users}
                brands={allBrands}
                products={allProducts}
                onGoOrders={() => setTab("orders")}
                onEditOrder={openEditOrderModal}
              />
            )}

            {/* VIEW 2: ORDERS */}
            {tab === "orders" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Tìm mã đơn, khách hàng, gói..."
                      className="h-10 w-64 rounded-xl border border-slate-800 bg-[#0b1324] pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    aria-label="Lọc trạng thái đơn"
                    className="h-10 rounded-xl border border-slate-800 bg-[#0b1324] px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="all">Tất cả trạng thái ({orders.length})</option>
                    <option value="PENDING">Chờ giao ({pendingOrdersCount})</option>
                    <option value="COMPLETED">Hoàn thành</option>
                    <option value="CANCELLED">Đã hoàn tiền</option>
                  </select>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b1324]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-slate-800 bg-[#080f1e] text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Mã đơn</th>
                          <th className="px-4 py-3">Khách hàng</th>
                          <th className="px-4 py-3">Gói dịch vụ</th>
                          <th className="px-4 py-3">Trạng thái</th>
                          <th className="px-4 py-3">Thông tin bàn giao</th>
                          <th className="px-4 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredOrders.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-10 text-center text-xs text-slate-400"
                            >
                              Không có đơn hàng nào phù hợp.
                            </td>
                          </tr>
                        ) : (
                          filteredOrders.map((o) => (
                            <tr
                              key={o.id}
                              className="transition hover:bg-[#101a30]"
                            >
                              <td className="px-4 py-3.5">
                                <div className="font-mono text-xs font-bold text-blue-300">
                                  {o.orderCode}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-400">
                                  {new Date(o.createdAt).toLocaleString("vi-VN")}
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-semibold text-white">
                                  @{o.username || `#${o.userId}`}
                                </div>
                                <div className="text-xs text-slate-400">
                                  {o.userEmail}
                                </div>
                                {o.userNote && (
                                  <div className="mt-0.5 text-[11px] text-amber-300">
                                    Ghi chú: {o.userNote}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-semibold text-white">
                                  {o.productName}
                                </div>
                                <div className="text-xs font-semibold text-emerald-400">
                                  {o.brandName} • {formatVnd(o.price)}
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-xs">
                                {o.status === "COMPLETED" ? (
                                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                                    Hoàn thành
                                  </span>
                                ) : o.status === "CANCELLED" ? (
                                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-semibold text-rose-300">
                                    Đã hoàn tiền
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-300">
                                    Chờ giao
                                  </span>
                                )}
                              </td>
                              <td className="max-w-xs px-4 py-3.5 text-xs text-slate-300">
                                <p className="line-clamp-2 whitespace-pre-line">
                                  {o.deliveryInfo}
                                </p>
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => openEditOrderModal(o)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-[#080f1e] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-500/50 hover:text-white"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  Xử lý / Giao acc
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 2B: DEPOSITS */}
            {tab === "deposits" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={depositSearch}
                      onChange={(e) => setDepositSearch(e.target.value)}
                      placeholder="Tìm mã NAP..., username, mã GD..."
                      className="h-10 w-64 rounded-xl border border-slate-800 bg-[#0b1324] pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                    />
                  </div>
                  <select
                    value={depositStatusFilter}
                    onChange={(e) => setDepositStatusFilter(e.target.value)}
                    aria-label="Lọc trạng thái nạp"
                    className="h-10 rounded-xl border border-slate-800 bg-[#0b1324] px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="all">Tất cả ({deposits.length})</option>
                    <option value="PENDING">
                      Chờ duyệt ({pendingDepositsCount})
                    </option>
                    <option value="APPROVED">Đã cộng tiền</option>
                    <option value="CANCELLED">Đã hủy</option>
                  </select>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b1324]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-slate-800 bg-[#080f1e] text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Mã nạp</th>
                          <th className="px-4 py-3">Khách hàng</th>
                          <th className="px-4 py-3">Số tiền</th>
                          <th className="px-4 py-3">Nguồn / Mã GD</th>
                          <th className="px-4 py-3">Trạng thái</th>
                          <th className="px-4 py-3">Thời gian</th>
                          <th className="px-4 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredDeposits.length === 0 ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="px-4 py-10 text-center text-xs text-slate-400"
                            >
                              Chưa có lệnh nạp tiền nào.
                            </td>
                          </tr>
                        ) : (
                          filteredDeposits.map((d) => (
                            <tr
                              key={d.id}
                              className="transition hover:bg-slate-900/40"
                            >
                              <td className="px-4 py-3 font-mono font-bold text-blue-300">
                                {d.depositCode}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-semibold text-white">
                                  @{d.username || d.userId}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {d.userEmail}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-bold text-emerald-400">
                                {formatVnd(d.amount)}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-300">
                                <div>{d.source}</div>
                                {d.bankReference && (
                                  <div className="font-mono text-[11px] text-slate-400">
                                    {d.bankReference}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {d.status === "APPROVED" ? (
                                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                    Đã cộng
                                  </span>
                                ) : d.status === "CANCELLED" ? (
                                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                                    Đã hủy
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                                    Chờ duyệt
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-400">
                                {new Date(d.createdAt).toLocaleString("vi-VN")}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {d.status === "PENDING" ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        processDeposit(d.id, "APPROVE")
                                      }
                                      className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                                    >
                                      Duyệt cộng tiền
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        processDeposit(d.id, "CANCEL")
                                      }
                                      className="cursor-pointer rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-rose-500/15 hover:text-rose-300"
                                    >
                                      Hủy
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-500">
                                    Đã xử lý
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 3: PRODUCTS */}
            {tab === "products" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex items-center">
                      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Tìm tên gói, hãng..."
                        className="h-10 w-64 rounded-xl border border-slate-800 bg-[#0b1324] pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                      />
                    </div>
                    <select
                      value={filterBrandId}
                      onChange={(e) => setFilterBrandId(e.target.value)}
                      aria-label="Lọc theo hãng"
                      className="h-10 rounded-xl border border-slate-800 bg-[#0b1324] px-3 text-xs text-white outline-none focus:border-blue-500"
                    >
                      <option value="all">Tất cả hãng ({allProducts.length})</option>
                      {allBrands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.categoryName} / {b.name} ({b.products.length})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b1324]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-slate-800 bg-[#080f1e] text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Sản phẩm</th>
                          <th className="px-4 py-3">Hãng / Danh mục</th>
                          <th className="px-4 py-3">Giá bán</th>
                          <th className="px-4 py-3">Tình trạng</th>
                          <th className="px-4 py-3">Hiển thị</th>
                          <th className="px-4 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredProducts.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-10 text-center text-xs text-slate-400"
                            >
                              Không có sản phẩm nào phù hợp.
                            </td>
                          </tr>
                        ) : (
                          filteredProducts.map((p) => {
                            const discount = calcDiscountPercent(
                              p.price,
                              p.originalPrice
                            );
                            return (
                              <tr
                                key={p.id}
                                className="transition hover:bg-[#101a30]"
                              >
                                <td className="px-4 py-3.5">
                                  <div className="font-semibold text-white">
                                    {p.name}
                                  </div>
                                  <div className="text-xs text-slate-400">
                                    {p.warranty || "Không có ghi chú bảo hành"}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2">
                                    <BrandMark
                                      name={p.brand.name}
                                      color={p.brand.color}
                                      badgeText={p.brand.badgeText}
                                      logoUrl={p.brand.logoUrl}
                                      size="sm"
                                    />
                                    <div>
                                      <div className="text-xs font-semibold text-slate-200">
                                        {p.brand.name}
                                      </div>
                                      <div className="text-[11px] text-slate-400">
                                        {p.categoryName}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="font-bold text-emerald-400">
                                    {formatVnd(p.price)}
                                  </div>
                                  {p.originalPrice && (
                                    <div className="text-xs text-slate-400">
                                      <span className="line-through">
                                        {formatVnd(p.originalPrice)}
                                      </span>
                                      {discount !== null && ` (-${discount}%)`}
                                    </div>
                                  )}
                                </td>
                                <td className="px-4 py-3.5 text-xs">
                                  {p.stockStatus === "OUT_OF_STOCK" ? (
                                    <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-semibold text-rose-300">
                                      Hết hàng
                                    </span>
                                  ) : p.stockStatus === "CONTACT" ? (
                                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-300">
                                      Liên hệ
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                                      {p.stockCount !== null
                                        ? `Còn ${p.stockCount}`
                                        : "Còn hàng"}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      mutateJson(
                                        `/api/admin/products/${p.id}`,
                                        "PATCH",
                                        { isVisible: !p.isVisible },
                                        p.isVisible
                                          ? "Đã ẩn sản phẩm"
                                          : "Đã hiện sản phẩm"
                                      )
                                    }
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                                      p.isVisible
                                        ? "bg-blue-500/15 text-blue-300"
                                        : "bg-slate-800 text-slate-400"
                                    }`}
                                  >
                                    {p.isVisible ? (
                                      <>
                                        <Eye className="h-3.5 w-3.5" /> Hiện
                                      </>
                                    ) : (
                                      <>
                                        <EyeOff className="h-3.5 w-3.5" /> Ẩn
                                      </>
                                    )}
                                  </button>
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditProduct(p)}
                                      aria-label={`Sửa ${p.name}`}
                                      className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm(`Xóa gói "${p.name}"?`)) {
                                          mutateJson(
                                            `/api/admin/products/${p.id}`,
                                            "DELETE",
                                            undefined,
                                            "Đã xóa sản phẩm"
                                          );
                                        }
                                      }}
                                      aria-label={`Xóa ${p.name}`}
                                      className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 4: CATEGORIES & BRANDS */}
            {tab === "catalog" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Danh mục Sidebar
                      </h2>
                      <p className="text-xs text-slate-400">
                        Bật/tắt các dịch vụ mở rộng (VPS, Proxy, MXH...)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCreateCategory}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Thêm danh mục
                    </button>
                  </div>

                  <div className="space-y-2">
                    {categories.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080f1e] p-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              {c.name}
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                              {c.groupName}
                            </span>
                          </div>
                          <p className="truncate text-xs text-slate-400">
                            {c.brands.length} hãng • Thứ tự: {c.sortOrder}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              mutateJson(
                                `/api/admin/categories/${c.id}`,
                                "PATCH",
                                { isVisible: !c.isVisible },
                                c.isVisible
                                  ? "Đã ẩn danh mục"
                                  : "Đã hiện danh mục"
                              )
                            }
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs ${
                              c.isVisible
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {c.isVisible ? (
                              <>
                                <Eye className="h-3.5 w-3.5" /> Hiện
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" /> Đang ẩn
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditCategory(c)}
                            aria-label={`Sửa danh mục ${c.name}`}
                            className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                confirm(
                                  `Xóa danh mục "${c.name}" và toàn bộ hãng/sản phẩm bên trong?`
                                )
                              ) {
                                mutateJson(
                                  `/api/admin/categories/${c.id}`,
                                  "DELETE",
                                  undefined,
                                  "Đã xóa danh mục"
                                );
                              }
                            }}
                            aria-label={`Xóa danh mục ${c.name}`}
                            className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Thương hiệu / Nhóm gói
                      </h2>
                      <p className="text-xs text-slate-400">
                        ChatGPT, Cursor AI Pro, Claude Max...
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCreateBrand}
                      disabled={categories.length === 0}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Thêm hãng
                    </button>
                  </div>

                  <div className="space-y-2">
                    {allBrands.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080f1e] p-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <BrandMark
                            name={b.name}
                            color={b.color}
                            badgeText={b.badgeText}
                            logoUrl={b.logoUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-white">
                              {b.name}
                            </div>
                            <div className="truncate text-xs text-slate-400">
                              {b.categoryName} • {b.products.length} gói
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              mutateJson(
                                `/api/admin/brands/${b.id}`,
                                "PATCH",
                                { isVisible: !b.isVisible },
                                b.isVisible
                                  ? "Đã ẩn thương hiệu"
                                  : "Đã hiện thương hiệu"
                              )
                            }
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs ${
                              b.isVisible
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {b.isVisible ? (
                              <>
                                <Eye className="h-3.5 w-3.5" /> Hiện
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" /> Ẩn
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditBrand(b)}
                            aria-label={`Sửa hãng ${b.name}`}
                            className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                confirm(
                                  `Xóa thương hiệu "${b.name}" và toàn bộ gói bên trong?`
                                )
                              ) {
                                mutateJson(
                                  `/api/admin/brands/${b.id}`,
                                  "DELETE",
                                  undefined,
                                  "Đã xóa thương hiệu"
                                );
                              }
                            }}
                            aria-label={`Xóa hãng ${b.name}`}
                            className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* VIEW 5: USERS */}
            {tab === "users" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Tìm tên, email, SĐT..."
                      className="h-10 w-64 rounded-xl border border-slate-800 bg-[#0b1324] pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    aria-label="Lọc vai trò"
                    className="h-10 rounded-xl border border-slate-800 bg-[#0b1324] px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="all">Tất cả vai trò ({users.length})</option>
                    <option value="admin">Quản trị viên (Admin)</option>
                    <option value="user">Thành viên</option>
                  </select>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b1324]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-slate-800 bg-[#080f1e] text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Tài khoản</th>
                          <th className="px-4 py-3">Email & Liên hệ</th>
                          <th className="px-4 py-3">Số dư ví</th>
                          <th className="px-4 py-3">Vai trò</th>
                          <th className="px-4 py-3">Trạng thái</th>
                          <th className="px-4 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-10 text-center text-xs text-slate-400"
                            >
                              Chưa có người dùng nào phù hợp.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => {
                            const isSelf = currentUserId === u.id;
                            return (
                              <tr
                                key={u.id}
                                className="transition hover:bg-[#101a30]"
                              >
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2.5">
                                    <UserAvatar
                                      username={u.username}
                                      fullName={u.fullName}
                                      avatar={u.avatar}
                                      size="sm"
                                    />
                                    <div>
                                      <div className="flex items-center gap-1.5 font-semibold text-white">
                                        <span>{u.fullName || u.username}</span>
                                        {u.isVerified && (
                                          <VerifiedBadge className="h-4 w-4" />
                                        )}
                                        {isSelf && (
                                          <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] text-blue-300">
                                            Bạn
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-slate-400">
                                        @{u.username}
                                        {u.note ? ` • ${u.note}` : ""}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="text-slate-200">{u.email}</div>
                                  {u.phone && (
                                    <div className="text-xs text-slate-400">
                                      SĐT: {u.phone}
                                    </div>
                                  )}
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="font-bold text-emerald-400">
                                    {formatVnd(u.balance)}
                                  </div>
                                  <div className="mt-1 flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateJson(
                                          `/api/admin/users/${u.id}`,
                                          "PATCH",
                                          { balanceDelta: 100000 },
                                          `Đã cộng ${formatVnd(100000)} cho ${u.username}`
                                        )
                                      }
                                      className="cursor-pointer rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300 hover:bg-blue-500/25"
                                    >
                                      +100k
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateJson(
                                          `/api/admin/users/${u.id}`,
                                          "PATCH",
                                          { balanceDelta: 500000 },
                                          `Đã cộng ${formatVnd(500000)} cho ${u.username}`
                                        )
                                      }
                                      className="cursor-pointer rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                                    >
                                      +500k
                                    </button>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <button
                                    type="button"
                                    disabled={isSelf}
                                    onClick={() =>
                                      mutateJson(
                                        `/api/admin/users/${u.id}`,
                                        "PATCH",
                                        {
                                          role:
                                            u.role === "admin"
                                              ? "user"
                                              : "admin",
                                        },
                                        u.role === "admin"
                                          ? "Đã chuyển về Thành viên"
                                          : "Đã cấp quyền Admin"
                                      )
                                    }
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                      u.role === "admin"
                                        ? "bg-amber-500/15 text-amber-300"
                                        : "bg-slate-800 text-slate-300"
                                    } disabled:cursor-not-allowed`}
                                  >
                                    {u.role === "admin" ? (
                                      <>
                                        <Shield className="h-3 w-3" /> Admin
                                      </>
                                    ) : (
                                      <>
                                        <Users className="h-3 w-3" /> Thành viên
                                      </>
                                    )}
                                  </button>
                                </td>
                                <td className="px-4 py-3.5">
                                  <button
                                    type="button"
                                    disabled={isSelf}
                                    onClick={() =>
                                      mutateJson(
                                        `/api/admin/users/${u.id}`,
                                        "PATCH",
                                        {
                                          status:
                                            u.status === "active"
                                              ? "inactive"
                                              : "active",
                                        },
                                        u.status === "active"
                                          ? "Đã khóa tài khoản"
                                          : "Đã mở khóa tài khoản"
                                      )
                                    }
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                      u.status === "active"
                                        ? "bg-emerald-500/15 text-emerald-300"
                                        : "bg-rose-500/15 text-rose-300"
                                    } disabled:cursor-not-allowed`}
                                  >
                                    {u.status === "active" ? (
                                      <>
                                        <UserCheck className="h-3 w-3" /> Hoạt
                                        động
                                      </>
                                    ) : (
                                      <>
                                        <UserX className="h-3 w-3" /> Đã khóa
                                      </>
                                    )}
                                  </button>
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateJson(
                                          `/api/admin/users/${u.id}`,
                                          "PATCH",
                                          { isVerified: !u.isVerified },
                                          u.isVerified
                                            ? "Đã gỡ Tick xanh"
                                            : "Đã kích hoạt Tick xanh"
                                        )
                                      }
                                      aria-label={
                                        u.isVerified
                                          ? `Gỡ Tick xanh ${u.username}`
                                          : `Cấp Tick xanh ${u.username}`
                                      }
                                      title={
                                        u.isVerified
                                          ? "Gỡ Tick xanh"
                                          : "Cấp Tick xanh"
                                      }
                                      className={`cursor-pointer rounded-lg border p-1.5 ${
                                        u.isVerified
                                          ? "border-sky-500/40 bg-sky-500/15 text-sky-400"
                                          : "border-slate-700 text-slate-400 hover:text-sky-300"
                                      }`}
                                    >
                                      <BadgeCheck className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditUser(u)}
                                      aria-label={`Sửa ${u.username}`}
                                      className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                    </button>
                                    {!isSelf && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          mutateJson(
                                            `/api/admin/users/${u.id}`,
                                            "PATCH",
                                            {
                                              status:
                                                u.status === "active"
                                                  ? "inactive"
                                                  : "active",
                                            },
                                            u.status === "active"
                                              ? "Đã khóa tài khoản"
                                              : "Đã mở khóa tài khoản"
                                          )
                                        }
                                        aria-label={`Khóa hoặc mở khóa ${u.username}`}
                                        className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-amber-300 hover:bg-amber-500/15"
                                      >
                                        <ShieldOff className="h-4 w-4" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      disabled={isSelf}
                                      onClick={() => {
                                        if (
                                          confirm(
                                            `Xóa tài khoản "${u.username}" (${u.email})?`
                                          )
                                        ) {
                                          mutateJson(
                                            `/api/admin/users/${u.id}`,
                                            "DELETE",
                                            undefined,
                                            "Đã xóa người dùng"
                                          );
                                        }
                                      }}
                                      aria-label={`Xóa ${u.username}`}
                                      className="cursor-pointer rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 6: SETTINGS */}
            {tab === "settings" && (
              <form
                onSubmit={saveConfig}
                className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]"
              >
                <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Thông tin Shop & Liên hệ
                    </h2>
                    <p className="text-xs text-slate-400">
                      Hiển thị trên header, hộp thoại Liên hệ & Hướng dẫn nạp
                      ví
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Tên website / Shop
                      </label>
                      <input
                        type="text"
                        required
                        value={config.storeName}
                        onChange={(e) =>
                          setConfig({ ...config, storeName: e.target.value })
                        }
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Số điện thoại / Hotline
                      </label>
                      <input
                        type="text"
                        value={config.phone}
                        onChange={(e) =>
                          setConfig({ ...config, phone: e.target.value })
                        }
                        placeholder="09xx xxx xxx"
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Slogan / Mô tả ngắn
                    </label>
                    <input
                      type="text"
                      value={config.slogan}
                      onChange={(e) =>
                        setConfig({ ...config, slogan: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Thanh thông báo nổi bật đầu trang (để trống để ẩn)
                    </label>
                    <input
                      type="text"
                      value={config.announcement}
                      onChange={(e) =>
                        setConfig({ ...config, announcement: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Link Zalo
                      </label>
                      <input
                        type="url"
                        value={config.zaloUrl}
                        onChange={(e) =>
                          setConfig({ ...config, zaloUrl: e.target.value })
                        }
                        placeholder="https://zalo.me/..."
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Link Telegram
                      </label>
                      <input
                        type="url"
                        value={config.telegramUrl}
                        onChange={(e) =>
                          setConfig({ ...config, telegramUrl: e.target.value })
                        }
                        placeholder="https://t.me/..."
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Link Facebook
                      </label>
                      <input
                        type="url"
                        value={config.facebookUrl}
                        onChange={(e) =>
                          setConfig({ ...config, facebookUrl: e.target.value })
                        }
                        placeholder="https://m.me/..."
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Ghi chú hỗ trợ khách hàng
                    </label>
                    <textarea
                      rows={2}
                      value={config.supportNote}
                      onChange={(e) =>
                        setConfig({ ...config, supportNote: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Thông tin chuyển khoản / Hướng dẫn nạp ví (+ Nạp)
                    </label>
                    <textarea
                      rows={3}
                      value={config.depositNote}
                      onChange={(e) =>
                        setConfig({ ...config, depositNote: e.target.value })
                      }
                      placeholder="VD: MB Bank - STK: 0123456789 - Chủ TK: NGUYEN NGOC DAT"
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Right Column: Telegram Bot & Save CTA */}
                <div className="space-y-4">
                  <div className="space-y-4 rounded-2xl border border-sky-500/30 bg-[#0b1324] p-6">
                    <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                      <Send className="h-4 w-4" />
                      <span>Bot Telegram báo đơn hàng mới</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      1. Tạo Bot qua <strong>@BotFather</strong> (gõ{" "}
                      <code>/newbot</code>) để lấy Token.
                      <br />
                      2. Bấm <strong>Start</strong> với Bot của bạn trên
                      Telegram.
                      <br />
                      3. Dán Token ➔ <strong>Tự lấy Chat ID</strong> ➔{" "}
                      <strong>Gửi test thử</strong> ➔{" "}
                      <strong>Lưu cấu hình</strong>.
                    </p>

                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Telegram Bot Token
                      </label>
                      <input
                        type="password"
                        value={config.telegramBotToken ?? ""}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            telegramBotToken: e.target.value,
                          })
                        }
                        placeholder="123456789:ABCdef..."
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Telegram Chat ID
                      </label>
                      <input
                        type="text"
                        value={config.telegramChatId ?? ""}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            telegramChatId: e.target.value,
                          })
                        }
                        placeholder="VD: 5123456789"
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-sky-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={tgBusy}
                        onClick={detectTelegramChatId}
                        className="h-10 cursor-pointer rounded-xl border border-slate-700 bg-[#070d1a] text-xs font-semibold text-slate-200 transition hover:border-sky-500 hover:text-sky-300 disabled:opacity-50"
                      >
                        Tự lấy Chat ID
                      </button>
                      <button
                        type="button"
                        disabled={tgBusy}
                        onClick={testTelegramBot}
                        className="h-10 cursor-pointer rounded-xl bg-sky-600 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:opacity-50"
                      >
                        Gửi test thử
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={tgBusy}
                      onClick={activateTelegramWebhook}
                      className="h-10 w-full cursor-pointer rounded-xl border border-sky-500/40 bg-sky-500/10 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20 disabled:opacity-50"
                    >
                      Bật nút duyệt nạp qua Telegram (Webhook HTTPS)
                    </button>
                  </div>

                  <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-[#0b1324] p-6">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <Wallet className="h-4 w-4" />
                      <span>Ngân hàng VietQR & Webhook SePay/PayOS</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      Điền STK để khách bấm <strong>+ Nạp</strong> hiện mã QR tự
                      điền sẵn số tiền & mã lệnh <code>NAPxxxxxx</code>.
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          Ngân hàng
                        </label>
                        <select
                          value={config.bankCode || "MB"}
                          onChange={(e) =>
                            setConfig({ ...config, bankCode: e.target.value })
                          }
                          className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-emerald-500"
                        >
                          {VIET_BANKS.map((b) => (
                            <option key={b.code} value={b.code}>
                              {b.code} — {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          Số tài khoản
                        </label>
                        <input
                          type="text"
                          value={config.bankAccount || ""}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              bankAccount: e.target.value,
                            })
                          }
                          placeholder="VD: 0123456789"
                          className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 font-mono text-sm text-white outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Tên chủ tài khoản (không dấu)
                      </label>
                      <input
                        type="text"
                        value={config.bankAccountName || ""}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            bankAccountName: e.target.value,
                          })
                        }
                        placeholder="VD: NGUYEN NGOC DAT"
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm uppercase text-white outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Webhook Secret (dùng khi nối SePay / PayOS)
                      </label>
                      <input
                        type="password"
                        value={config.depositWebhookSecret ?? ""}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            depositWebhookSecret: e.target.value,
                          })
                        }
                        placeholder="Tự đặt chuỗi bí mật bảo vệ webhook..."
                        className="mt-1.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-emerald-500"
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        Endpoint nhận Webhook: <code>/api/webhooks/deposit</code>
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    <span>
                      {savingConfig ? "Đang lưu..." : "Lưu toàn bộ cấu hình"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </main>
        </div>
      </div>

      {/* MODAL 1: PRODUCT */}
      <AdminModal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? "Sửa gói sản phẩm" : "Thêm gói sản phẩm mới"}
        maxWidth="lg"
      >
        <form onSubmit={saveProduct} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Thương hiệu / Hãng
            </label>
            <select
              required
              value={productForm.brandId}
              onChange={(e) =>
                setProductForm({ ...productForm, brandId: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            >
              {allBrands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.categoryName} / {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Tên gói sản phẩm
            </label>
            <input
              type="text"
              required
              value={productForm.name}
              onChange={(e) =>
                setProductForm({ ...productForm, name: e.target.value })
              }
              placeholder="Ví dụ: ChatGPT Plus 1 Tháng | Bảo Hành Full"
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Kiểu định giá
              </label>
              <select
                value={productForm.pricingMode}
                onChange={(e) =>
                  setProductForm({ ...productForm, pricingMode: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              >
                <option value="FIXED">Theo gói / Kênh cố định</option>
                <option value="PER_1K">Theo 1.000 lượt (/1K - SMM)</option>
                <option value="CONTACT">Yêu cầu xử lý / Báo giá</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Nhóm con / Ngách (tùy chọn)
              </label>
              <input
                type="text"
                value={productForm.subGroup}
                onChange={(e) =>
                  setProductForm({ ...productForm, subGroup: e.target.value })
                }
                placeholder="VD: Dịch Vụ Việt Nam / Kênh US"
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
          </div>
          {productForm.pricingMode === "PER_1K" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Số lượng tối thiểu
                </label>
                <input
                  type="number"
                  min={1}
                  value={productForm.minQty}
                  onChange={(e) =>
                    setProductForm({ ...productForm, minQty: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Số lượng tối đa
                </label>
                <input
                  type="number"
                  min={1}
                  value={productForm.maxQty}
                  onChange={(e) =>
                    setProductForm({ ...productForm, maxQty: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
                />
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Giá bán (VNĐ)
              </label>
              <input
                type="number"
                min={0}
                required
                value={productForm.price}
                onChange={(e) =>
                  setProductForm({ ...productForm, price: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Giá gốc (tùy chọn)
              </label>
              <input
                type="number"
                min={0}
                value={productForm.originalPrice}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    originalPrice: e.target.value,
                  })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Trạng thái
              </label>
              <select
                value={productForm.stockStatus}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    stockStatus: e.target.value,
                  })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              >
                <option value="IN_STOCK">Còn hàng</option>
                <option value="CONTACT">Liên hệ báo giá</option>
                <option value="OUT_OF_STOCK">Hết hàng</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Số lượng tồn
              </label>
              <input
                type="number"
                min={0}
                value={productForm.stockCount}
                onChange={(e) =>
                  setProductForm({ ...productForm, stockCount: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Bảo hành
              </label>
              <input
                type="text"
                value={productForm.warranty}
                onChange={(e) =>
                  setProductForm({ ...productForm, warranty: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Nhãn nổi bật
              </label>
              <input
                type="text"
                value={productForm.badge}
                onChange={(e) =>
                  setProductForm({ ...productForm, badge: e.target.value })
                }
                placeholder="Bán chạy / Hot"
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Mô tả chi tiết (mỗi dòng 1 ý)
            </label>
            <textarea
              rows={3}
              value={productForm.features}
              onChange={(e) =>
                setProductForm({ ...productForm, features: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={productForm.isVisible}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    isVisible: e.target.checked,
                  })
                }
              />
              Hiển thị trên bảng giá
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Thứ tự:</span>
              <input
                type="number"
                value={productForm.sortOrder}
                onChange={(e) =>
                  setProductForm({ ...productForm, sortOrder: e.target.value })
                }
                className="w-20 rounded-lg border border-slate-700 bg-[#070d1a] px-2 py-1 text-xs text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Lưu sản phẩm
            </button>
          </div>
        </form>
      </AdminModal>

      {/* MODAL 2: CATEGORY */}
      <AdminModal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? "Sửa danh mục" : "Thêm danh mục mới"}
      >
        <form onSubmit={saveCategory} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Tên danh mục
            </label>
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Nhóm Sidebar
              </label>
              <input
                type="text"
                value={catForm.groupName}
                onChange={(e) =>
                  setCatForm({ ...catForm, groupName: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Icon
              </label>
              <select
                value={catForm.icon}
                onChange={(e) =>
                  setCatForm({ ...catForm, icon: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              >
                <option value="Bot">Bot (AI)</option>
                <option value="ThumbsUp">ThumbsUp (Tăng Tương Tác)</option>
                <option value="Zap">Zap (Auto MXH)</option>
                <option value="BadgeCheck">BadgeCheck (Tick Xanh)</option>
                <option value="Music">Music (Kênh TikTok)</option>
                <option value="MessageCircle">MessageCircle (Zalo)</option>
                <option value="Server">Server (VPS)</option>
                <option value="Cloud">Cloud (Proxy)</option>
                <option value="Globe">Globe (Quốc tế)</option>
                <option value="Share2">Share2 (MXH)</option>
                <option value="Cpu">Cpu</option>
                <option value="Sparkles">Sparkles</option>
                <option value="Package">Package</option>
                <option value="Layers">Layers</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Kiểu giao diện hiển thị (Layout)
            </label>
            <select
              value={catForm.layoutType}
              onChange={(e) =>
                setCatForm({ ...catForm, layoutType: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            >
              <option value="DEFAULT">Mặc định (Bảng giá gói AI)</option>
              <option value="SMM">Tăng Tương Tác (Lưới Nền tảng & /1K)</option>
              <option value="SERVICE_CARDS">Auto MXH (Thẻ dịch vụ & Mũi tên)</option>
              <option value="TIKTOK_SHOP">Kho Kênh TikTok (Thẻ kênh + Bộ lọc)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Mô tả danh mục
            </label>
            <textarea
              rows={2}
              value={catForm.description}
              onChange={(e) =>
                setCatForm({ ...catForm, description: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={catForm.isVisible}
                onChange={(e) =>
                  setCatForm({ ...catForm, isVisible: e.target.checked })
                }
              />
              Hiển thị trên Sidebar
            </label>
            <input
              type="number"
              value={catForm.sortOrder}
              onChange={(e) =>
                setCatForm({ ...catForm, sortOrder: e.target.value })
              }
              className="w-20 rounded-lg border border-slate-700 bg-[#070d1a] px-2 py-1 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Lưu danh mục
            </button>
          </div>
        </form>
      </AdminModal>

      {/* MODAL 3: BRAND */}
      <AdminModal
        open={brandModalOpen}
        onClose={() => setBrandModalOpen(false)}
        title={editingBrand ? "Sửa thương hiệu" : "Thêm thương hiệu mới"}
      >
        <form onSubmit={saveBrand} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Thuộc danh mục
            </label>
            <select
              required
              value={brandForm.categoryId}
              onChange={(e) =>
                setBrandForm({ ...brandForm, categoryId: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Tên thương hiệu / Hãng
            </label>
            <input
              type="text"
              required
              value={brandForm.name}
              onChange={(e) =>
                setBrandForm({ ...brandForm, name: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Ký hiệu ngắn (3 ký tự)
              </label>
              <input
                type="text"
                maxLength={4}
                value={brandForm.badgeText}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, badgeText: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Màu đại diện
              </label>
              <input
                type="color"
                value={brandForm.color}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, color: e.target.value })
                }
                className="mt-1 h-10 w-full cursor-pointer rounded-xl border border-slate-700 bg-[#070d1a] p-1"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              URL Logo (tùy chọn)
            </label>
            <input
              type="url"
              value={brandForm.logoUrl}
              onChange={(e) =>
                setBrandForm({ ...brandForm, logoUrl: e.target.value })
              }
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={brandForm.isVisible}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, isVisible: e.target.checked })
                }
              />
              Hiển thị
            </label>
            <input
              type="number"
              value={brandForm.sortOrder}
              onChange={(e) =>
                setBrandForm({ ...brandForm, sortOrder: e.target.value })
              }
              className="w-20 rounded-lg border border-slate-700 bg-[#070d1a] px-2 py-1 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBrandModalOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Lưu hãng
            </button>
          </div>
        </form>
      </AdminModal>

      {/* MODAL 4: USER */}
      <AdminModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={editingUser ? "Sửa tài khoản người dùng" : "Tạo người dùng mới"}
      >
        <form onSubmit={saveUser} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Tên đăng nhập
            </label>
            <input
              type="text"
              required
              value={userForm.username}
              onChange={(e) =>
                setUserForm({ ...userForm, username: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Email
            </label>
            <input
              type="email"
              required
              value={userForm.email}
              onChange={(e) =>
                setUserForm({ ...userForm, email: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              {editingUser
                ? "Mật khẩu mới (để trống nếu giữ nguyên)"
                : "Mật khẩu (tối thiểu 6 ký tự)"}
            </label>
            <input
              type="password"
              required={!editingUser}
              minLength={editingUser ? undefined : 6}
              value={userForm.password}
              onChange={(e) =>
                setUserForm({ ...userForm, password: e.target.value })
              }
              placeholder="••••••"
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Vai trò
              </label>
              <select
                value={userForm.role}
                onChange={(e) =>
                  setUserForm({ ...userForm, role: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              >
                <option value="user">Thành viên</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Trạng thái
              </label>
              <select
                value={userForm.status}
                onChange={(e) =>
                  setUserForm({ ...userForm, status: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              >
                <option value="active">Hoạt động</option>
                <option value="inactive">Khóa</option>
              </select>
            </div>
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              Số dư ví (VNĐ)
            </label>
            <input
              type="number"
              min={0}
              value={userForm.balance}
              onChange={(e) =>
                setUserForm({ ...userForm, balance: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                SĐT / Zalo
              </label>
              <input
                type="text"
                value={userForm.phone}
                onChange={(e) =>
                  setUserForm({ ...userForm, phone: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Ghi chú
              </label>
              <input
                type="text"
                value={userForm.note}
                onChange={(e) =>
                  setUserForm({ ...userForm, note: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
              />
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={userForm.isVerified}
              onChange={(e) =>
                setUserForm({ ...userForm, isVerified: e.target.checked })
              }
            />
            <BadgeCheck className="h-4 w-4 text-sky-400" />
            Cấp Tick xanh xác minh
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Lưu người dùng
            </button>
          </div>
        </form>
      </AdminModal>

      {/* MODAL 5: ORDER */}
      <AdminModal
        open={Boolean(editingOrder)}
        onClose={() => setEditingOrder(null)}
        title={
          editingOrder ? `Xử lý đơn ${editingOrder.orderCode}` : "Xử lý đơn"
        }
        subtitle={
          editingOrder
            ? `${editingOrder.productName} • ${formatVnd(editingOrder.price)}`
            : undefined
        }
      >
        <form onSubmit={saveOrderUpdate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Trạng thái đơn hàng
            </label>
            <select
              value={orderForm.status}
              onChange={(e) =>
                setOrderForm({ ...orderForm, status: e.target.value })
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white"
            >
              <option value="PENDING">Chờ giao</option>
              <option value="COMPLETED">Hoàn thành (Đã giao)</option>
              <option value="CANCELLED">Hủy đơn & Hoàn tiền vào ví</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Thông tin bàn giao / Credential (khách sẽ thấy ngay)
            </label>
            <textarea
              rows={4}
              value={orderForm.deliveryInfo}
              onChange={(e) =>
                setOrderForm({ ...orderForm, deliveryInfo: e.target.value })
              }
              placeholder="Email | Pass | 2FA hoặc API Key..."
              className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingOrder(null)}
              className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Đóng
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Lưu cập nhật đơn
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
