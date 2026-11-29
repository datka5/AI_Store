"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  Save,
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
import { BrandMark } from "@/components/BrandMark";
import { calcDiscountPercent, formatVnd } from "@/lib/format";
import type {
  BrandDTO,
  CategoryDTO,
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
  currentUserId?: number | null;
}

type AdminTab = "products" | "catalog" | "users" | "orders" | "settings";

export function AdminClient({
  initialAuthenticated,
  initialConfig,
  initialCategories,
  initialUsers = [],
  initialOrders = [],
  currentUserId = null,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("products");
  const [config, setConfig] = useState<ShopConfigDTO>(initialConfig);
  const [categories, setCategories] = useState<CategoryDTO[]>(initialCategories);
  const [users, setUsers] = useState<UserDTO[]>(initialUsers);
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Filters on Orders tab
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [editingOrder, setEditingOrder] = useState<OrderDTO | null>(null);
  const [orderForm, setOrderForm] = useState({
    status: "COMPLETED",
    deliveryInfo: "",
  });

  // Filters on Users tab
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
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

  // Filters on Products tab
  const [filterBrandId, setFilterBrandId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [productForm, setProductForm] = useState({
    brandId: "",
    name: "",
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

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryDTO | null>(null);
  const [catForm, setCatForm] = useState({
    name: "",
    groupName: "AI & LẬP TRÌNH",
    icon: "Bot",
    description: "",
    sortOrder: "0",
    isVisible: true,
  });

  // Brand modal state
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

  function showToast(text: string, type: "ok" | "err" = "ok") {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  }

  async function refreshAll() {
    setLoading(true);
    try {
      const [storeRes, usersRes, ordersRes] = await Promise.all([
        fetch("/api/store?all=1", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/orders", { cache: "no-store" }),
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
      for (const b of c.brands) {
        list.push({ ...b, categoryName: c.name });
      }
    }
    return list;
  }, [categories]);

  const allProducts = useMemo(() => {
    const list: Array<
      ProductDTO & { brand: BrandDTO; categoryName: string }
    > = [];
    for (const c of categories) {
      for (const b of c.brands) {
        for (const p of b.products) {
          list.push({ ...p, brand: b, categoryName: c.name });
        }
      }
    }
    return list;
  }, [categories]);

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

  // --- Product Handlers ---
  function openCreateProduct() {
    setEditingProduct(null);
    setProductForm({
      brandId: String(allBrands[0]?.id ?? ""),
      name: "",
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
    const payload = {
      brandId: Number(productForm.brandId),
      name: productForm.name,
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
    };

    const url = editingProduct
      ? `/api/admin/products/${editingProduct.id}`
      : "/api/admin/products";
    const method = editingProduct ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Lưu sản phẩm thất bại", "err");
      return;
    }

    setProductModalOpen(false);
    await refreshAll();
    showToast(editingProduct ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm mới");
  }

  async function toggleProductVisibility(p: ProductDTO) {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !p.isVisible }),
    });
    if (res.ok) {
      await refreshAll();
      showToast(p.isVisible ? "Đã ẩn sản phẩm" : "Đã hiện sản phẩm");
    }
  }

  async function deleteProduct(p: ProductDTO) {
    if (!confirm(`Xóa gói "${p.name}"?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshAll();
      showToast("Đã xóa sản phẩm");
    }
  }

  // --- Category Handlers ---
  function openCreateCategory() {
    setEditingCat(null);
    setCatForm({
      name: "",
      groupName: "DỊCH VỤ KHÁC",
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
      icon: c.icon,
      description: c.description,
      sortOrder: String(c.sortOrder),
      isVisible: c.isVisible,
    });
    setCatModalOpen(true);
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...catForm,
      sortOrder: Number(catForm.sortOrder) || 0,
    };
    const url = editingCat
      ? `/api/admin/categories/${editingCat.id}`
      : "/api/admin/categories";
    const method = editingCat ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Lưu danh mục thất bại", "err");
      return;
    }

    setCatModalOpen(false);
    await refreshAll();
    showToast(editingCat ? "Đã cập nhật danh mục" : "Đã thêm danh mục mới");
  }

  async function toggleCategoryVisibility(c: CategoryDTO) {
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !c.isVisible }),
    });
    if (res.ok) {
      await refreshAll();
      showToast(c.isVisible ? "Đã ẩn danh mục" : "Đã hiện danh mục");
    }
  }

  async function deleteCategory(c: CategoryDTO) {
    if (
      !confirm(
        `Xóa danh mục "${c.name}"? Tất cả hãng và sản phẩm bên trong cũng sẽ bị xóa!`
      )
    )
      return;
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshAll();
      showToast("Đã xóa danh mục");
    }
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
    const payload = {
      ...brandForm,
      categoryId: Number(brandForm.categoryId),
      sortOrder: Number(brandForm.sortOrder) || 0,
    };
    const url = editingBrand
      ? `/api/admin/brands/${editingBrand.id}`
      : "/api/admin/brands";
    const method = editingBrand ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Lưu thương hiệu thất bại", "err");
      return;
    }

    setBrandModalOpen(false);
    await refreshAll();
    showToast(editingBrand ? "Đã cập nhật thương hiệu" : "Đã thêm thương hiệu");
  }

  async function toggleBrandVisibility(b: BrandDTO) {
    const res = await fetch(`/api/admin/brands/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !b.isVisible }),
    });
    if (res.ok) {
      await refreshAll();
      showToast(b.isVisible ? "Đã ẩn thương hiệu" : "Đã hiện thương hiệu");
    }
  }

  async function deleteBrand(b: BrandDTO) {
    if (
      !confirm(
        `Xóa thương hiệu "${b.name}" và toàn bộ sản phẩm thuộc hãng này?`
      )
    )
      return;
    const res = await fetch(`/api/admin/brands/${b.id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshAll();
      showToast("Đã xóa thương hiệu");
    }
  }

  // --- User Handlers ---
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
    const url = editingUser
      ? `/api/admin/users/${editingUser.id}`
      : "/api/admin/users";
    const method = editingUser ? "PATCH" : "POST";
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
      : {
          ...userForm,
          balance: Number(userForm.balance) || 0,
        };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Lưu người dùng thất bại", "err");
      return;
    }

    setUserModalOpen(false);
    await refreshAll();
    showToast(
      editingUser ? "Đã cập nhật người dùng" : "Đã tạo tài khoản người dùng"
    );
  }

  async function adjustUserBalance(u: UserDTO, delta: number) {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ balanceDelta: delta }),
    });
    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Không thể cộng số dư", "err");
      return;
    }
    await refreshAll();
    showToast(`Đã cộng ${formatVnd(delta)} cho ${u.username}`);
  }

  async function toggleUserVerified(u: UserDTO) {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVerified: !u.isVerified }),
    });
    if (!res.ok) {
      showToast("Không thể đổi Tick xanh", "err");
      return;
    }
    await refreshAll();
    showToast(u.isVerified ? "Đã gỡ Tick xanh" : "Đã kích hoạt Tick xanh");
  }

  // --- Order Handlers ---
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

  function openEditOrderModal(o: OrderDTO) {
    setEditingOrder(o);
    setOrderForm({
      status: o.status,
      deliveryInfo: o.deliveryInfo,
    });
  }

  async function saveOrderUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingOrder) return;
    const res = await fetch(`/api/admin/orders/${editingOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderForm),
    });
    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Không thể cập nhật đơn hàng", "err");
      return;
    }
    setEditingOrder(null);
    await refreshAll();
    showToast("Đã cập nhật đơn hàng");
  }

  async function toggleUserStatus(u: UserDTO) {
    const nextStatus = u.status === "active" ? "inactive" : "active";
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Không thể thay đổi trạng thái", "err");
      return;
    }
    await refreshAll();
    showToast(
      nextStatus === "active" ? "Đã mở khóa tài khoản" : "Đã khóa tài khoản"
    );
  }

  async function toggleUserRole(u: UserDTO) {
    const nextRole = u.role === "admin" ? "user" : "admin";
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Không thể đổi vai trò", "err");
      return;
    }
    await refreshAll();
    showToast(
      nextRole === "admin"
        ? "Đã cấp quyền Admin"
        : "Đã chuyển về Thành viên"
    );
  }

  async function deleteUser(u: UserDTO) {
    if (!confirm(`Xóa tài khoản "${u.username}" (${u.email})?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || "Không thể xóa người dùng", "err");
      return;
    }
    await refreshAll();
    showToast("Đã xóa người dùng");
  }

  // --- Config Handler ---
  async function saveConfig(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (res.ok) {
      const updated = await res.json();
      setConfig(updated);
      showToast("Đã lưu thông tin cửa hàng & liên hệ");
    } else {
      showToast("Không thể lưu cấu hình", "err");
    }
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060b16] p-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#0b1324] p-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                Đăng nhập Quản trị
              </h1>
              <p className="text-xs text-slate-400">
                {config.storeName} Admin Panel
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Mật khẩu Admin
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu quản trị..."
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
            {loginError && (
              <p className="text-xs text-rose-400">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {loading ? "Đang kiểm tra..." : "Đăng nhập"}
            </button>
          </form>

          <div className="mt-4 flex flex-col items-center gap-2">
            <Link
              href="/login"
              className="text-xs font-medium text-blue-400 hover:underline"
            >
              Đăng nhập bằng Email tại trang /login
            </Link>
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Quay về bảng giá {config.storeName}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl ${
            toast.type === "ok"
              ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
              : "border-rose-500/40 bg-rose-950/90 text-rose-200"
          }`}
        >
          <Check className="h-4 w-4" />
          {toast.text}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#080f1e]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">
                {config.storeName} — Quản trị
              </h1>
              <p className="text-xs text-slate-400">
                Quản lý danh mục, hãng, giá sản phẩm và kênh liên hệ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={refreshAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Làm mới
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Xem trang web
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Thoát
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 px-4 pb-3 sm:px-6">
          <button
            onClick={() => setTab("products")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "products"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" />
            Sản phẩm & Giá ({allProducts.length})
          </button>
          <button
            onClick={() => setTab("catalog")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "catalog"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <Tag className="h-4 w-4" />
            Danh mục & Hãng ({categories.length} / {allBrands.length})
          </button>
          <button
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "users"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            Người dùng ({users.length})
          </button>
          <button
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "orders"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <Receipt className="h-4 w-4" />
            Đơn hàng ({orders.length})
          </button>
          <button
            onClick={() => setTab("settings")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "settings"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <Settings className="h-4 w-4" />
            Thông tin Shop & Liên hệ
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* TAB 1: PRODUCTS */}
        {tab === "products" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên gói, hãng..."
                  className="w-64 rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500"
                />
                <select
                  value={filterBrandId}
                  onChange={(e) => setFilterBrandId(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="all">Tất cả hãng ({allProducts.length})</option>
                  {allBrands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.categoryName} / {b.name} ({b.products.length})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={openCreateProduct}
                disabled={allBrands.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Thêm gói sản phẩm
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1324]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-[#080f1e] text-xs uppercase text-slate-400">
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
                          className="px-4 py-8 text-center text-slate-500"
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
                            className="transition hover:bg-slate-900/50"
                          >
                            <td className="px-4 py-3">
                              <div className="font-semibold text-white">
                                {p.name}
                              </div>
                              <div className="text-xs text-slate-400">
                                {p.warranty || "Không có ghi chú bảo hành"}
                              </div>
                            </td>
                            <td className="px-4 py-3">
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
                                  <div className="text-[11px] text-slate-500">
                                    {p.categoryName}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-emerald-400">
                                {formatVnd(p.price)}
                              </div>
                              {p.originalPrice && (
                                <div className="text-xs text-slate-500">
                                  <span className="line-through">
                                    {formatVnd(p.originalPrice)}
                                  </span>
                                  {discount !== null && ` (-${discount}%)`}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {p.stockStatus === "OUT_OF_STOCK" ? (
                                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-rose-300">
                                  Hết hàng
                                </span>
                              ) : p.stockStatus === "CONTACT" ? (
                                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-300">
                                  Liên hệ
                                </span>
                              ) : (
                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                                  {p.stockCount !== null
                                    ? `Còn ${p.stockCount}`
                                    : "Còn hàng"}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => toggleProductVisibility(p)}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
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
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openEditProduct(p)}
                                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                                  title="Sửa"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => deleteProduct(p)}
                                  className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15"
                                  title="Xóa"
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

        {/* TAB 2: CATEGORIES & BRANDS */}
        {tab === "catalog" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Categories */}
            <section className="space-y-3 rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Danh mục Sidebar
                  </h2>
                  <p className="text-xs text-slate-400">
                    Bật/tắt để ẩn hoặc hiện các dịch vụ mở rộng (VPS, Proxy...)
                  </p>
                </div>
                <button
                  onClick={openCreateCategory}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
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
                        <span className="font-semibold text-white">
                          {c.name}
                        </span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                          {c.groupName}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {c.brands.length} hãng • Thứ tự: {c.sortOrder}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        onClick={() => toggleCategoryVisibility(c)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${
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
                        onClick={() => openEditCategory(c)}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteCategory(c)}
                        className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Brands */}
            <section className="space-y-3 rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Thương hiệu / Nhóm gói
                  </h2>
                  <p className="text-xs text-slate-400">
                    Ví dụ: ChatGPT, Cursor AI Pro, Claude Max...
                  </p>
                </div>
                <button
                  onClick={openCreateBrand}
                  disabled={categories.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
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
                        <div className="truncate font-semibold text-white">
                          {b.name}
                        </div>
                        <div className="truncate text-xs text-slate-500">
                          {b.categoryName} • {b.products.length} gói
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        onClick={() => toggleBrandVisibility(b)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${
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
                        onClick={() => openEditBrand(b)}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteBrand(b)}
                        className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15"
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

        {/* TAB 3: USERS MANAGEMENT */}
        {tab === "users" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Tìm tên, email, SĐT..."
                  className="w-64 rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500"
                />
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="all">Tất cả vai trò ({users.length})</option>
                  <option value="admin">Quản trị viên (Admin)</option>
                  <option value="user">Thành viên</option>
                </select>
              </div>

              <button
                onClick={openCreateUser}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                <UserPlus className="h-4 w-4" />
                Thêm người dùng
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1324]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-[#080f1e] text-xs uppercase text-slate-400">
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
                          className="px-4 py-8 text-center text-slate-500"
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
                            className="transition hover:bg-slate-900/50"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5 font-semibold text-white">
                                <span>{u.username}</span>
                                {u.isVerified && (
                                  <BadgeCheck className="h-4 w-4 text-sky-400" />
                                )}
                                {isSelf && (
                                  <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] text-blue-300">
                                    Bạn
                                  </span>
                                )}
                              </div>
                              {u.note && (
                                <div className="text-xs text-slate-400">
                                  {u.note}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-slate-200">{u.email}</div>
                              {u.phone && (
                                <div className="text-xs text-slate-400">
                                  SĐT: {u.phone}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-emerald-400">
                                {formatVnd(u.balance)}
                              </div>
                              <div className="mt-1 flex items-center gap-1">
                                <button
                                  onClick={() => adjustUserBalance(u, 100000)}
                                  className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300 hover:bg-blue-500/25"
                                >
                                  +100k
                                </button>
                                <button
                                  onClick={() => adjustUserBalance(u, 500000)}
                                  className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                                >
                                  +500k
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                disabled={isSelf}
                                onClick={() => toggleUserRole(u)}
                                title={
                                  isSelf
                                    ? "Không thể tự đổi quyền"
                                    : "Bấm để đổi vai trò"
                                }
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
                            <td className="px-4 py-3">
                              <button
                                disabled={isSelf}
                                onClick={() => toggleUserStatus(u)}
                                title={
                                  isSelf
                                    ? "Không thể tự khóa"
                                    : "Bấm để khóa/mở khóa"
                                }
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  u.status === "active"
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : "bg-rose-500/15 text-rose-300"
                                } disabled:cursor-not-allowed`}
                              >
                                {u.status === "active" ? (
                                  <>
                                    <UserCheck className="h-3 w-3" /> Hoạt động
                                  </>
                                ) : (
                                  <>
                                    <UserX className="h-3 w-3" /> Đã khóa
                                  </>
                                )}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => toggleUserVerified(u)}
                                  className={`rounded-lg border p-1.5 ${
                                    u.isVerified
                                      ? "border-sky-500/40 bg-sky-500/15 text-sky-400"
                                      : "border-slate-700 text-slate-400 hover:text-sky-300"
                                  }`}
                                  title={
                                    u.isVerified
                                      ? "Gỡ Tick xanh"
                                      : "Cấp Tick xanh"
                                  }
                                >
                                  <BadgeCheck className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => openEditUser(u)}
                                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                                  title="Sửa / Đổi mật khẩu"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                {!isSelf && (
                                  <button
                                    onClick={() => toggleUserStatus(u)}
                                    className="rounded-lg border border-slate-700 p-1.5 text-amber-300 hover:bg-amber-500/15"
                                    title={
                                      u.status === "active"
                                        ? "Khóa tài khoản"
                                        : "Mở khóa tài khoản"
                                    }
                                  >
                                    <ShieldOff className="h-4 w-4" />
                                  </button>
                                )}
                                <button
                                  disabled={isSelf}
                                  onClick={() => deleteUser(u)}
                                  className="rounded-lg border border-slate-700 p-1.5 text-rose-400 hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                                  title="Xóa"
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

        {/* TAB 4: ORDERS MANAGEMENT */}
        {tab === "orders" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Tìm mã đơn, khách hàng, tên gói..."
                  className="w-64 rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#0b1324] px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="all">Tất cả trạng thái ({orders.length})</option>
                  <option value="PENDING">Chờ giao</option>
                  <option value="COMPLETED">Hoàn thành</option>
                  <option value="CANCELLED">Đã hoàn tiền</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1324]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-[#080f1e] text-xs uppercase text-slate-400">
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
                          className="px-4 py-8 text-center text-slate-500"
                        >
                          Chưa có đơn hàng nào.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr
                          key={o.id}
                          className="transition hover:bg-slate-900/50"
                        >
                          <td className="px-4 py-3">
                            <div className="font-mono text-xs font-bold text-blue-300">
                              {o.orderCode}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {new Date(o.createdAt).toLocaleString("vi-VN")}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">
                              {o.username || `#${o.userId}`}
                            </div>
                            <div className="text-xs text-slate-400">
                              {o.userEmail}
                            </div>
                            {o.userNote && (
                              <div className="mt-0.5 text-[11px] text-amber-300">
                                Note: {o.userNote}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">
                              {o.productName}
                            </div>
                            <div className="text-xs text-emerald-400">
                              {o.brandName} • {formatVnd(o.price)}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs">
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
                          <td className="max-w-xs px-4 py-3 text-xs text-slate-300">
                            <p className="line-clamp-2 whitespace-pre-line">
                              {o.deliveryInfo}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => openEditOrderModal(o)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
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

        {/* TAB 5: SHOP SETTINGS */}
        {tab === "settings" && (
          <form
            onSubmit={saveConfig}
            className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-800 bg-[#0b1324] p-6"
          >
            <div>
              <h2 className="text-lg font-bold text-white">
                Thông tin cửa hàng & Link liên hệ
              </h2>
              <p className="text-xs text-slate-400">
                Các đường dẫn này sẽ hiển thị khi khách bấm &ldquo;Đặt mua&rdquo;
                hoặc &ldquo;Hỗ trợ&rdquo;.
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
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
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
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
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
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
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
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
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
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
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
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Ghi chú hỗ trợ khách hàng
              </label>
              <textarea
                rows={3}
                value={config.supportNote}
                onChange={(e) =>
                  setConfig({ ...config, supportNote: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Thông tin chuyển khoản / Hướng dẫn nạp tiền vào ví (+ Nạp)
              </label>
              <textarea
                rows={3}
                value={config.depositNote}
                onChange={(e) =>
                  setConfig({ ...config, depositNote: e.target.value })
                }
                placeholder="VD: Ngân hàng MB Bank - STK: 0123456789 - Chủ TK: NGUYEN NGOC DAT"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <Save className="h-4 w-4" />
              Lưu cấu hình
            </button>
          </form>
        )}
      </main>

      {/* PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-[#0b1324] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingProduct ? "Sửa gói sản phẩm" : "Thêm gói sản phẩm mới"}
              </h3>
              <button
                onClick={() => setProductModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveProduct} className="mt-4 space-y-3.5">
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                />
              </div>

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
                    placeholder="220000"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    placeholder="470000"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                  >
                    <option value="IN_STOCK">Còn hàng</option>
                    <option value="CONTACT">Liên hệ báo giá</option>
                    <option value="OUT_OF_STOCK">Hết hàng</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Số lượng tồn (để trống nếu không cần)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stockCount}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        stockCount: e.target.value,
                      })
                    }
                    placeholder="98"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                      setProductForm({
                        ...productForm,
                        warranty: e.target.value,
                      })
                    }
                    placeholder="Bảo hành 30 ngày"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Nhãn nổi bật (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={productForm.badge}
                    onChange={(e) =>
                      setProductForm({ ...productForm, badge: e.target.value })
                    }
                    placeholder="Bán chạy / Hot / Mới"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Mô tả chi tiết (mỗi dòng 1 ý)
                </label>
                <textarea
                  rows={4}
                  value={productForm.features}
                  onChange={(e) =>
                    setProductForm({ ...productForm, features: e.target.value })
                  }
                  placeholder={"Hàng chuẩn, ổn định cao\nĐịnh dạng: Email | Pass | 2FA\nHỗ trợ kích hoạt nhanh"}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-slate-300">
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
                      setProductForm({
                        ...productForm,
                        sortOrder: e.target.value,
                      })
                    }
                    className="w-20 rounded-lg border border-slate-700 bg-[#070d1a] px-2 py-1 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Lưu sản phẩm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1324] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingCat ? "Sửa danh mục" : "Thêm danh mục mới"}
              </h3>
              <button
                onClick={() => setCatModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveCategory} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Tên danh mục
                </label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) =>
                    setCatForm({ ...catForm, name: e.target.value })
                  }
                  placeholder="Ví dụ: AI Agent, VPS, Proxy..."
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Nhóm trên Sidebar
                  </label>
                  <input
                    type="text"
                    value={catForm.groupName}
                    onChange={(e) =>
                      setCatForm({ ...catForm, groupName: e.target.value })
                    }
                    placeholder="AI & LẬP TRÌNH"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                  >
                    <option value="Bot">Bot (AI)</option>
                    <option value="Server">Server (VPS)</option>
                    <option value="Cloud">Cloud (Proxy)</option>
                    <option value="Globe">Globe (Quốc tế)</option>
                    <option value="Share2">Share2 (MXH)</option>
                    <option value="Cpu">Cpu (Kỹ thuật)</option>
                    <option value="Sparkles">Sparkles</option>
                    <option value="Package">Package</option>
                    <option value="Layers">Layers</option>
                  </select>
                </div>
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
                <label className="inline-flex items-center gap-2 text-xs text-slate-300">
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
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Lưu danh mục
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BRAND MODAL */}
      {brandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1324] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingBrand ? "Sửa thương hiệu" : "Thêm thương hiệu mới"}
              </h3>
              <button
                onClick={() => setBrandModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveBrand} className="mt-4 space-y-3.5">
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  placeholder="Ví dụ: ChatGPT, Cursor AI Pro..."
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    placeholder="GPT"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    className="mt-1 h-9 w-full cursor-pointer rounded-xl border border-slate-700 bg-[#070d1a] p-1"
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs text-slate-300">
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
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Lưu hãng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USER MODAL */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1324] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingUser ? "Sửa tài khoản người dùng" : "Tạo người dùng mới"}
              </h3>
              <button
                onClick={() => setUserModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveUser} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Tên đăng nhập / Họ tên
                </label>
                <input
                  type="text"
                  required
                  value={userForm.username}
                  onChange={(e) =>
                    setUserForm({ ...userForm, username: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Số điện thoại / Zalo
                </label>
                <input
                  type="text"
                  value={userForm.phone}
                  onChange={(e) =>
                    setUserForm({ ...userForm, phone: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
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
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Lưu người dùng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER PROCESS MODAL */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1324] p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  Xử lý đơn {editingOrder.orderCode}
                </h3>
                <p className="text-xs text-slate-400">
                  {editingOrder.productName} • {formatVnd(editingOrder.price)}
                </p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveOrderUpdate} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Trạng thái đơn hàng
                </label>
                <select
                  value={orderForm.status}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, status: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white"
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
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Lưu cập nhật đơn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
