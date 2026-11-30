"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  ChevronUp,
  Headphones,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  Wallet,
  X,
} from "lucide-react";
import { CategoryIcon } from "@/components/BrandMark";
import { ContactModal } from "@/components/ContactModal";
import { DepositModal } from "@/components/DepositModal";
import { SearchCommandModal } from "@/components/SearchCommandModal";
import { UserAvatar, VerifiedBadge } from "@/components/UserAvatar";
import { formatVnd } from "@/lib/format";
import type {
  BrandDTO,
  CategoryDTO,
  ProductDTO,
  SessionUser,
  ShopConfigDTO,
} from "@/types/store";

interface AppShellProps {
  config: ShopConfigDTO;
  categories: CategoryDTO[];
  currentUser: SessionUser | null;
  balance?: number;
  pageTitle?: string;
  activeCategoryId?: number | null;
  onSelectCategory?: (categoryId: number) => void;
  onSelectSearchProduct?: (hit: {
    category: CategoryDTO;
    brand: BrandDTO;
    product: ProductDTO;
  }) => void;
  depositOpen?: boolean;
  setDepositOpen?: (v: boolean) => void;
  contactOpen?: boolean;
  setContactOpen?: (v: boolean) => void;
  contactSelected?: { product: ProductDTO; brand: BrandDTO } | null;
  children: React.ReactNode;
}

export function AppShell({
  config,
  categories,
  currentUser,
  balance: balanceProp,
  pageTitle,
  activeCategoryId,
  onSelectCategory,
  onSelectSearchProduct,
  depositOpen: depositOpenProp,
  setDepositOpen: setDepositOpenProp,
  contactOpen: contactOpenProp,
  setContactOpen: setContactOpenProp,
  contactSelected = null,
  children,
}: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [internalDepositOpen, setInternalDepositOpen] = useState(false);
  const [internalContactOpen, setInternalContactOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isLightTheme, setIsLightTheme] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const headerActionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileMenuOpen && !notifOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (
        headerActionsRef.current &&
        !headerActionsRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [profileMenuOpen, notifOpen]);

  const depositOpen = depositOpenProp ?? internalDepositOpen;
  const setDepositOpen = setDepositOpenProp ?? setInternalDepositOpen;
  const contactOpen = contactOpenProp ?? internalContactOpen;
  const setContactOpen = setContactOpenProp ?? setInternalContactOpen;

  const balance = balanceProp ?? currentUser?.balance ?? 0;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setProfileMenuOpen(false);
        setNotifOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groupedCategories = useMemo(() => {
    const map = new Map<string, CategoryDTO[]>();
    for (const cat of categories) {
      const group = cat.groupName || "DỊCH VỤ";
      const list = map.get(group) ?? [];
      list.push(cat);
      map.set(group, list);
    }
    return Array.from(map.entries());
  }, [categories]);

  async function handleLogout() {
    setProfileMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function renderSidebarContent() {
    return (
      <div className="flex h-full flex-col justify-between overflow-y-auto bg-[#080f1e] p-4">
        <div>
          <div className="flex items-center justify-between px-1 pb-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight text-white">
                  {config.storeName}
                </div>
                <div className="text-[11px] text-slate-400">
                  Bảng báo giá dịch vụ
                </div>
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Đóng menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-[#0d162a] px-3 py-2.5 text-xs text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              Tìm dịch vụ, trang...
            </span>
            <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <nav className="mt-5 space-y-5">
            <div>
              <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                TRANG CHÍNH
              </div>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  pathname === "/"
                    ? "border border-blue-500/30 bg-blue-600/15 text-blue-300"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <Home className="h-4 w-4 shrink-0" />
                <span>Trang chủ dịch vụ</span>
              </Link>
            </div>

            {groupedCategories.map(([groupName, items]) => {
              const isCollapsed = Boolean(collapsedGroups[groupName]);
              return (
                <div key={groupName}>
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedGroups((prev) => ({
                        ...prev,
                        [groupName]: !prev[groupName],
                      }))
                    }
                    aria-expanded={!isCollapsed}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 pb-2.5 pt-0.5 text-xs font-bold uppercase tracking-wider text-slate-400 transition hover:text-slate-200"
                  >
                    <span>{groupName}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-800/90 px-2 py-0.5 text-[11px] font-bold text-slate-300">
                        {items.length}
                      </span>
                      {isCollapsed ? (
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                      ) : (
                        <ChevronUp className="h-4 w-4 text-slate-500" />
                      )}
                    </span>
                  </button>
                  {!isCollapsed && (
                    <div className="space-y-1.5">
                      {items.map((cat) => {
                        const isActive =
                          pathname === "/" && activeCategoryId === cat.id;
                        const count = cat.brands.reduce(
                          (acc, b) => acc + b.products.length,
                          0
                        );
                        return (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setMobileMenuOpen(false);
                              if (onSelectCategory && pathname === "/") {
                                onSelectCategory(cat.id);
                              } else {
                                router.push(`/?cat=${encodeURIComponent(cat.slug)}`);
                              }
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-3 text-[14px] font-semibold transition ${
                              isActive
                                ? "border border-blue-500/35 bg-blue-600/15 text-blue-200 shadow-sm"
                                : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                            }`}
                          >
                            <span className="flex items-center gap-3 truncate">
                              <CategoryIcon
                                name={cat.icon}
                                className="h-[18px] w-[18px] shrink-0"
                              />
                              <span className="truncate">{cat.name}</span>
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                                isActive
                                  ? "bg-blue-500/25 text-blue-200"
                                  : "bg-slate-800 text-slate-400"
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setContactOpen(true);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
          >
            <Headphones className="h-4 w-4 text-sky-400" />
            Hỗ trợ kỹ thuật
          </button>

          {!currentUser && (
            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/30 transition hover:bg-blue-500"
            >
              <LogIn className="h-4 w-4" />
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors ${
        isLightTheme
          ? "bg-slate-100 text-slate-900"
          : "bg-[#060b16] text-slate-100"
      }`}
    >
      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-full w-72 border-r border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-800/80 lg:block">
          {renderSidebarContent()}
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#060b16]/95 px-5 text-slate-100 backdrop-blur-md sm:px-7">
            <div className="flex min-w-0 items-center gap-3.5">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="cursor-pointer rounded-xl border border-slate-800 bg-[#0b1324] p-2.5 text-slate-300 hover:text-white lg:hidden"
                aria-label="Mở menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex min-w-0 items-center gap-2.5 text-base font-bold text-white">
                <LayoutGrid className="h-5 w-5 shrink-0 text-blue-400" />
                <span className="truncate">{pageTitle || config.storeName}</span>
              </div>
            </div>

            {currentUser ? (
              <div ref={headerActionsRef} className="flex shrink-0 items-center gap-2.5">
                {/* Wallet + Deposit */}
                <div className="flex h-10 items-center overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b1324]">
                  <div className="flex items-center gap-2 px-3.5 text-sm font-bold text-white">
                    <Wallet className="h-4 w-4 text-slate-300" />
                    <span>{formatVnd(balance)}</span>
                  </div>
                  <button
                    onClick={() => setDepositOpen(true)}
                    className="inline-flex h-full cursor-pointer items-center gap-1.5 bg-blue-600 px-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Nạp</span>
                  </button>
                </div>

                {/* Account Stats shortcut */}
                <Link
                  href="/account"
                  title="Thông tin tài khoản"
                  className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-[#0b1324] text-slate-300 transition hover:border-slate-700 hover:text-white md:inline-flex"
                >
                  <Calendar className="h-[18px] w-[18px]" />
                </Link>

                {/* Messages shortcut */}
                <Link
                  href="/messages"
                  title="Tin nhắn"
                  className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-[#0b1324] text-slate-300 transition hover:border-slate-700 hover:text-white sm:inline-flex"
                >
                  <MessageCircle className="h-[18px] w-[18px]" />
                </Link>

                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifOpen((v) => !v);
                      setProfileMenuOpen(false);
                    }}
                    title="Thông báo"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-800 bg-[#0b1324] text-slate-300 transition hover:border-slate-700 hover:text-white"
                  >
                    <Bell className="h-[18px] w-[18px]" />
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-700 bg-[#0b1324] p-3 shadow-2xl">
                      <div className="mb-2 text-xs font-bold text-white">
                        Thông báo hệ thống
                      </div>
                      <p className="rounded-xl bg-blue-500/10 p-2.5 text-xs text-blue-200">
                        {config.announcement ||
                          "Chào mừng bạn đến với AI Store!"}
                      </p>
                    </div>
                  )}
                </div>

                {/* Language Pill */}
                <div className="hidden h-10 items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0b1324] px-3 text-xs sm:text-sm font-semibold text-slate-200 md:inline-flex">
                  <span className="inline-flex h-4 w-5 items-center justify-center rounded-sm bg-rose-600 text-[10px] font-bold text-amber-300">
                    VN
                  </span>
                  <span>VI</span>
                </div>

                {/* Theme Toggle */}
                <button
                  onClick={() => setIsLightTheme((v) => !v)}
                  title="Chuyển giao diện Sáng / Tối"
                  className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-[#0e1a30] text-xs text-slate-200 transition hover:border-slate-600 sm:inline-flex"
                >
                  {isLightTheme ? (
                    <Sun className="h-[18px] w-[18px] text-amber-400" />
                  ) : (
                    <Moon className="h-[18px] w-[18px] text-sky-300" />
                  )}
                </button>

                {/* Profile Dropdown (Matches Image 1!) */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setProfileMenuOpen((v) => !v);
                      setNotifOpen(false);
                    }}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-slate-700/80 bg-[#0b1324] py-1 pr-3 pl-1.5 text-sm font-semibold text-white transition hover:border-slate-600"
                  >
                    <UserAvatar
                      username={currentUser.username}
                      fullName={currentUser.fullName}
                      avatar={currentUser.avatar}
                      size="sm"
                    />
                    <span className="hidden max-w-[120px] truncate sm:inline">
                      {currentUser.username}
                    </span>
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-700/90 bg-[#0b1324] p-2.5 shadow-2xl">
                      <div className="px-2 pb-2.5">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                          <span className="truncate">{currentUser.username}</span>
                          {currentUser.isVerified && (
                            <VerifiedBadge className="h-4 w-4" />
                          )}
                        </div>
                        <div className="truncate text-xs text-slate-400">
                          {currentUser.email}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between rounded-xl border border-slate-800 bg-[#111b30] px-3 py-2 text-xs">
                          <span className="text-slate-400">Số dư</span>
                          <span className="font-bold text-white">
                            {formatVnd(balance)}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-slate-800/90 pt-1.5 space-y-0.5">
                        <Link
                          href="/profile"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
                        >
                          <User className="h-4 w-4 text-slate-400" />
                          Hồ sơ
                        </Link>
                        <Link
                          href="/account"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
                        >
                          <BarChart3 className="h-4 w-4 text-slate-400" />
                          Thông tin tài khoản
                        </Link>
                        <Link
                          href="/messages"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/80"
                        >
                          <MessageCircle className="h-4 w-4 text-slate-400" />
                          Tin nhắn
                        </Link>
                        {currentUser.role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-800/80"
                          >
                            <Settings className="h-4 w-4" />
                            Trang Quản trị Admin
                          </Link>
                        )}
                      </div>

                      <div className="mt-1.5 border-t border-slate-800/90 pt-1.5">
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
                        >
                          <LogOut className="h-4 w-4" />
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  onClick={() => setSearchOpen(true)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-[#0b1324] px-3.5 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  <Search className="h-4 w-4 text-slate-400" />
                  <span className="hidden sm:inline">Tìm nhanh</span>
                  <kbd className="hidden rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-400 sm:inline">
                    Ctrl K
                  </kbd>
                </button>
                <div className="hidden h-10 items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0b1324] px-3 text-sm font-semibold text-slate-200 md:inline-flex">
                  <span className="inline-flex h-4 w-5 items-center justify-center rounded-sm bg-rose-600 text-[10px] font-bold text-amber-300">
                    VN
                  </span>
                  <span>VI</span>
                </div>
                <button
                  onClick={() => setIsLightTheme((v) => !v)}
                  title="Chuyển giao diện Sáng / Tối"
                  className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-[#0e1a30] text-xs text-slate-200 transition hover:border-slate-600 sm:inline-flex"
                >
                  {isLightTheme ? (
                    <Sun className="h-[18px] w-[18px] text-amber-400" />
                  ) : (
                    <Moon className="h-[18px] w-[18px] text-sky-300" />
                  )}
                </button>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/30 transition hover:bg-blue-500"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center rounded-xl border border-slate-700 bg-[#0b1324] px-4 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </header>

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
            {children}
          </main>
        </div>
      </div>

      {/* Global Modals */}
      <SearchCommandModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        categories={categories}
        onSelectProduct={(hit) => {
          if (onSelectSearchProduct) {
            onSelectSearchProduct(hit);
          } else {
            router.push("/");
          }
        }}
      />

      <DepositModal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        config={config}
        user={currentUser}
        balance={balance}
      />

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        config={config}
        selected={contactSelected}
      />
    </div>
  );
}
