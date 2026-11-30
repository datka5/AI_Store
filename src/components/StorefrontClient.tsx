"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  LogIn,
  MessageCircle,
  Receipt,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandMark } from "@/components/BrandMark";
import {
  AutoMxhCategoryView,
  SmmCategoryView,
  TikTokShopCategoryView,
} from "@/components/CategoryViews";
import { PurchaseModal } from "@/components/PurchaseModal";
import { calcDiscountPercent, formatVnd } from "@/lib/format";
import type {
  BrandDTO,
  CategoryDTO,
  OrderDTO,
  ProductDTO,
  SessionUser,
  ShopConfigDTO,
} from "@/types/store";

interface StorefrontClientProps {
  config: ShopConfigDTO;
  categories: CategoryDTO[];
  currentUser?: SessionUser | null;
  initialOrders?: OrderDTO[];
}

export function StorefrontClient({
  config,
  categories: initialCategories,
  currentUser = null,
  initialOrders = [],
}: StorefrontClientProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryDTO[]>(initialCategories);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(
    initialCategories[0]?.id ?? null
  );
  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string>("all");
  const [depositOpen, setDepositOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);

  const [balance, setBalance] = useState<number>(currentUser?.balance ?? 0);
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);

  const [selectedOrder, setSelectedOrder] = useState<{
    product: ProductDTO;
    brand: BrandDTO;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<number | null>(null);

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const catSlug = new URLSearchParams(window.location.search).get("cat");
    if (catSlug) {
      const matched = initialCategories.find((c) => c.slug === catSlug);
      if (matched) setActiveCategoryId(matched.id);
    }
  }, [initialCategories]);

  useEffect(() => {
    setBalance(currentUser?.balance ?? 0);
  }, [currentUser?.balance]);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const activeCategory = useMemo(
    () =>
      categories.find((c) => c.id === activeCategoryId) ?? categories[0] ?? null,
    [categories, activeCategoryId]
  );

  const brandsWithProducts = useMemo(() => {
    if (!activeCategory) return [];
    return activeCategory.brands.filter((b) => b.products.length > 0);
  }, [activeCategory]);

  const totalProductsInCategory = useMemo(
    () =>
      brandsWithProducts.reduce((sum, brand) => sum + brand.products.length, 0),
    [brandsWithProducts]
  );

  const visibleBrands = useMemo(() => {
    if (selectedBrandSlug === "all") return brandsWithProducts;
    return brandsWithProducts.filter((b) => b.slug === selectedBrandSlug);
  }, [brandsWithProducts, selectedBrandSlug]);

  async function handleCopyProduct(product: ProductDTO, brand: BrandDTO) {
    const text = `[${config.storeName}] Đặt gói: ${brand.name} - ${product.name} | Giá: ${formatVnd(product.price)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(product.id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === product.id ? null : cur));
      }, 1800);
    } catch {
      // ignore
    }
  }

  async function handleCopyCredential(order: OrderDTO) {
    const text = `${order.orderCode} | ${order.productName}\n${order.deliveryInfo}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrderId(order.id);
      setTimeout(() => {
        setCopiedOrderId((cur) => (cur === order.id ? null : cur));
      }, 1800);
    } catch {
      // ignore
    }
  }

  function renderOrderStatusBadge(status: string) {
    if (status === "COMPLETED") {
      return (
        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
          Hoàn thành
        </span>
      );
    }
    if (status === "CANCELLED") {
      return (
        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-400">
          Đã hoàn tiền
        </span>
      );
    }
    return (
      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
        Chờ giao
      </span>
    );
  }

  return (
    <AppShell
      config={config}
      categories={categories}
      currentUser={currentUser}
      balance={balance}
      pageTitle={activeCategory?.name ?? config.storeName}
      activeCategoryId={activeCategory?.id ?? null}
      onSelectCategory={(id) => {
        setActiveCategoryId(id);
        setSelectedBrandSlug("all");
        if (typeof window !== "undefined" && window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      }}
      onSelectSearchProduct={({ category, brand, product }) => {
        setActiveCategoryId(category.id);
        setSelectedBrandSlug(brand.slug);
        setSelectedOrder({ product, brand });
        setPurchaseOpen(true);
      }}
      depositOpen={depositOpen}
      setDepositOpen={setDepositOpen}
      contactOpen={contactOpen}
      setContactOpen={setContactOpen}
      contactSelected={selectedOrder}
    >
      {config.announcement && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-blue-500/25 bg-blue-500/10 px-4 py-2.5 text-xs text-blue-300 sm:text-sm">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-400" />
          <span>{config.announcement}</span>
        </div>
      )}

      {!activeCategory ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-10 text-center text-slate-200">
          <p className="text-base font-semibold text-white">
            Chưa có danh mục dịch vụ nào được hiển thị
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Vào trang Quản trị Admin để thêm hoặc bật hiển thị danh mục.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 ${
            activeCategory.layoutType === "SMM" ||
            activeCategory.layoutType === "SERVICE_CARDS" ||
            activeCategory.layoutType === "TIKTOK_SHOP"
              ? ""
              : "xl:grid-cols-[1fr_300px]"
          }`}
        >
          {/* Main Catalog */}
          <div className="min-w-0 space-y-5">
            <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0e182e] via-[#0b1324] to-[#09101f] p-5 text-slate-100 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  {brandsWithProducts.length > 0 && (
                    <div className="mb-3 flex flex-wrap items-center gap-1.5">
                      {brandsWithProducts.slice(0, 6).map((b) => (
                        <BrandMark
                          key={b.id}
                          name={b.name}
                          color={b.color}
                          badgeText={b.badgeText}
                          logoUrl={b.logoUrl}
                          size="sm"
                        />
                      ))}
                    </div>
                  )}
                  <h1 className="text-2xl font-extrabold tracking-tight text-white">
                    {activeCategory.name}
                  </h1>
                  <p className="mt-1 max-w-2xl text-sm text-slate-400">
                    {activeCategory.description || config.slogan}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => {
                      if (currentUser) {
                        setOrdersModalOpen(true);
                      } else {
                        setSelectedOrder(null);
                        setContactOpen(true);
                      }
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                  >
                    <Receipt className="h-4 w-4" />
                    Đơn hàng ({orders.length})
                  </button>
                  <button
                    onClick={() => {
                      setSelectedOrder(null);
                      setContactOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#080f1e]/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4 text-sky-400" />
                    Tư vấn nhanh
                  </button>
                </div>
              </div>
            </section>

            {activeCategory.layoutType === "SMM" ? (
              <SmmCategoryView
                brands={brandsWithProducts}
                selectedBrandSlug={selectedBrandSlug}
                onSelectBrandSlug={setSelectedBrandSlug}
                onSelectProduct={(product, brand) => {
                  setSelectedOrder({ product, brand });
                  setPurchaseOpen(true);
                }}
              />
            ) : activeCategory.layoutType === "SERVICE_CARDS" ? (
              <AutoMxhCategoryView
                brands={brandsWithProducts}
                selectedBrandSlug={selectedBrandSlug}
                onSelectBrandSlug={setSelectedBrandSlug}
                onSelectProduct={(product, brand) => {
                  setSelectedOrder({ product, brand });
                  setPurchaseOpen(true);
                }}
              />
            ) : activeCategory.layoutType === "TIKTOK_SHOP" ? (
              <TikTokShopCategoryView
                brands={brandsWithProducts}
                onSelectProduct={(product, brand) => {
                  setSelectedOrder({ product, brand });
                  setPurchaseOpen(true);
                }}
              />
            ) : (
              <>
                {/* Brand Filter Tabs */}
                {brandsWithProducts.length > 0 && (
                  <section className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setSelectedBrandSlug("all")}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        selectedBrandSlug === "all"
                          ? "border-blue-500 bg-blue-600/20 text-white shadow-sm shadow-blue-500/20"
                          : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                      <span>Tất cả</span>
                      <span className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[11px] text-slate-300">
                        {totalProductsInCategory}
                      </span>
                    </button>

                    {brandsWithProducts.map((brand) => {
                      const active = selectedBrandSlug === brand.slug;
                      return (
                        <button
                          key={brand.id}
                          onClick={() => setSelectedBrandSlug(brand.slug)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "border-blue-500 bg-blue-600/20 text-white shadow-sm shadow-blue-500/20"
                              : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700 hover:text-white"
                          }`}
                        >
                          <BrandMark
                            name={brand.name}
                            color={brand.color}
                            badgeText={brand.badgeText}
                            logoUrl={brand.logoUrl}
                            size="sm"
                          />
                          <span>{brand.name}</span>
                          <span className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[11px] text-slate-400">
                            {brand.products.length}
                          </span>
                        </button>
                      );
                    })}
                  </section>
                )}

                {/* Product Grid */}
                {visibleBrands.length === 0 ? (
                  <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-10 text-center text-sm text-slate-400">
                    Danh mục này hiện chưa có gói sản phẩm nào.
                  </div>
                ) : (
                  <div className="space-y-7">
                {visibleBrands.map((brand) => (
                  <section key={brand.id} className="space-y-3.5">
                    <div className="flex items-center gap-2.5">
                      <BrandMark
                        name={brand.name}
                        color={brand.color}
                        badgeText={brand.badgeText}
                        logoUrl={brand.logoUrl}
                        size="sm"
                      />
                      <h2 className="text-base font-bold">{brand.name}</h2>
                      <span className="rounded-full bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300">
                        {brand.products.length} gói
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
                      {brand.products.map((product) => {
                        const discount = calcDiscountPercent(
                          product.price,
                          product.originalPrice
                        );
                        const featureLines = product.features
                          .split("\n")
                          .map((l) => l.trim())
                          .filter(Boolean);
                        const isOut = product.stockStatus === "OUT_OF_STOCK";
                        const isContact = product.stockStatus === "CONTACT";

                        return (
                          <article
                            key={product.id}
                            className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b1324] p-4 text-slate-100 transition hover:border-slate-700 hover:bg-[#0e182d]"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="flex min-w-0 items-start gap-2.5">
                                  <BrandMark
                                    name={brand.name}
                                    color={brand.color}
                                    badgeText={brand.badgeText}
                                    logoUrl={brand.logoUrl}
                                    size="md"
                                  />
                                  <div className="min-w-0">
                                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">
                                      {product.name}
                                    </h3>
                                    {product.badge && (
                                      <span className="mt-1 inline-block rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300">
                                        {product.badge}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {discount !== null && (
                                  <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-400">
                                    -{discount}%
                                  </span>
                                )}
                              </div>

                              <div className="mt-4 flex items-baseline gap-2.5">
                                <span className="text-2xl font-extrabold tracking-tight text-white">
                                  {formatVnd(product.price)}
                                </span>
                                {product.originalPrice &&
                                  product.originalPrice > product.price && (
                                    <span className="text-xs text-slate-500 line-through">
                                      {formatVnd(product.originalPrice)}
                                    </span>
                                  )}
                              </div>

                              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                {isOut ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-400">
                                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                                    Tạm hết hàng
                                  </span>
                                ) : isContact ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                    Liên hệ báo giá
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    {product.stockCount !== null &&
                                    product.stockCount !== undefined
                                      ? `Còn ${product.stockCount}`
                                      : "Còn hàng"}
                                  </span>
                                )}

                                {product.warranty && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-0.5 text-[11px] text-slate-300">
                                    <ShieldCheck className="h-3 w-3 text-sky-400" />
                                    {product.warranty}
                                  </span>
                                )}
                              </div>

                              {featureLines.length > 0 && (
                                <ul className="mt-3.5 space-y-1.5 border-t border-slate-800/80 pt-3">
                                  {featureLines.map((line, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                                    >
                                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                                      <span>{line}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            <div className="mt-4 flex items-center gap-2 border-t border-slate-800/80 pt-3.5">
                              <button
                                onClick={() => handleCopyProduct(product, brand)}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                              >
                                {copiedId === product.id ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                    <span className="text-emerald-400">
                                      Đã copy
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Copy đơn</span>
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedOrder({ product, brand });
                                  setPurchaseOpen(true);
                                }}
                                disabled={isOut}
                                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                  isOut
                                    ? "cursor-not-allowed bg-slate-800 text-slate-500"
                                    : "bg-blue-600 text-white shadow-sm shadow-blue-600/25 hover:bg-blue-500"
                                }`}
                              >
                                <Wallet className="h-3.5 w-3.5" />
                                <span>{isOut ? "Hết hàng" : "Mua ngay"}</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Orders Rail (DEFAULT layout) */}
          {(activeCategory.layoutType === "DEFAULT" || !activeCategory.layoutType) && (
            <aside className="space-y-4">
            <div className="sticky top-20 rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5 text-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  Đơn hàng {activeCategory.name}
                </h3>
                {currentUser && orders.length > 0 && (
                  <button
                    onClick={() => setOrdersModalOpen(true)}
                    className="text-xs font-semibold text-blue-400 hover:underline"
                  >
                    Xem tất cả
                  </button>
                )}
              </div>

              {!currentUser ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-[#070d1a] p-6 text-center">
                  <Receipt className="mx-auto h-7 w-7 text-slate-500" />
                  <p className="mt-2.5 text-xs font-semibold text-slate-300">
                    Chưa có đơn
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Đăng nhập để thanh toán bằng ví. Mã đơn và credential sẽ được
                    lưu ở đây.
                  </p>
                  <Link
                    href="/login"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Đăng nhập ngay
                  </Link>
                </div>
              ) : orders.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-[#070d1a] p-6 text-center">
                  <Receipt className="mx-auto h-7 w-7 text-slate-500" />
                  <p className="mt-2.5 text-xs font-semibold text-slate-300">
                    Chưa có đơn
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Mã đơn và credential sẽ được lưu ở đây.
                  </p>
                </div>
              ) : (
                <div className="mt-3.5 space-y-2.5">
                  {orders.slice(0, 4).map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-slate-800 bg-[#070d1a] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-blue-300">
                          {o.orderCode}
                        </span>
                        {renderOrderStatusBadge(o.status)}
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs font-semibold text-white">
                        {o.productName}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{o.brandName}</span>
                        <span className="font-semibold text-emerald-400">
                          {formatVnd(o.price)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-start justify-between gap-2 rounded-lg bg-slate-900/80 p-2 text-[11px] text-slate-300">
                        <span className="line-clamp-2 whitespace-pre-line">
                          {o.deliveryInfo}
                        </span>
                        <button
                          onClick={() => handleCopyCredential(o)}
                          className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                          title="Copy thông tin đơn"
                        >
                          {copiedOrderId === o.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
          )}
        </div>
      )}

      {/* Orders Full Modal */}
      {ordersModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setOrdersModalOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0b1324] p-6 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Lịch sử đơn hàng của bạn ({orders.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Mã đơn, trạng thái và thông tin credential bàn giao
                </p>
              </div>
              <button
                onClick={() => setOrdersModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                Bạn chưa có đơn hàng nào.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl border border-slate-800 bg-[#070d1a] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-300">
                          {o.orderCode}
                        </span>
                        {renderOrderStatusBadge(o.status)}
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(o.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <div className="text-sm font-bold text-white">
                        {o.brandName} — {o.productName}
                      </div>
                      <div className="shrink-0 text-sm font-bold text-emerald-400">
                        {formatVnd(o.price)}
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-200">
                      <div className="whitespace-pre-line">{o.deliveryInfo}</div>
                      <button
                        onClick={() => handleCopyCredential(o)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                      >
                        {copiedOrderId === o.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Đã copy
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Purchase Modal */}
      <PurchaseModal
        open={purchaseOpen}
        onClose={() => setPurchaseOpen(false)}
        selected={selectedOrder}
        user={currentUser}
        balance={balance}
        onOpenDeposit={() => setDepositOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onPurchased={(order, newBalance) => {
          setOrders((prev) => [order, ...prev]);
          setBalance(newBalance);
          if (order.productId) {
            setCategories((prev) =>
              prev.map((cat) => ({
                ...cat,
                brands: cat.brands.map((b) => ({
                  ...b,
                  products: b.products.map((p) => {
                    if (p.id !== order.productId || p.stockCount === null) {
                      return p;
                    }
                    const nextStock = Math.max(0, p.stockCount - 1);
                    return {
                      ...p,
                      stockCount: nextStock,
                      stockStatus: nextStock <= 0 ? "OUT_OF_STOCK" : p.stockStatus,
                    };
                  }),
                })),
              }))
            );
          }
          router.refresh();
        }}
      />
    </AppShell>
  );
}
