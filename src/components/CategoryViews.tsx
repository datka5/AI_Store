"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Flame,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Radio,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Users,
  X,
  Zap,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { calcDiscountPercent, formatVnd } from "@/lib/format";
import type {
  BrandDTO,
  ProductDTO,
  SmmServiceMeta,
  TikTokChannelMeta,
} from "@/types/store";

export function parseProductMeta<T>(raw: string | null | undefined): T {
  if (!raw) return {} as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return {} as T;
  }
}

interface ViewCommonProps {
  brands: BrandDTO[];
  selectedBrandSlug: string;
  onSelectBrandSlug: (slug: string) => void;
  onSelectProduct: (product: ProductDTO, brand: BrandDTO) => void;
}

/**
 * Giao diện Tăng Tương Tác (SMM Panel Grid)
 */
export function SmmCategoryView({
  brands,
  selectedBrandSlug,
  onSelectBrandSlug,
  onSelectProduct,
}: ViewCommonProps) {
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});

  const totalServices = useMemo(
    () => brands.reduce((sum, b) => sum + b.products.length, 0),
    [brands]
  );

  const visibleBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list =
      selectedBrandSlug === "all"
        ? brands
        : brands.filter((b) => b.slug === selectedBrandSlug);

    return list
      .map((brand) => {
        const filtered = q
          ? brand.products.filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.subGroup.toLowerCase().includes(q) ||
                brand.name.toLowerCase().includes(q)
            )
          : brand.products;
        return { brand, products: filtered };
      })
      .filter((entry) => entry.products.length > 0);
  }, [brands, selectedBrandSlug, query]);

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative max-w-lg">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Like, follow, view..."
          aria-label="Tìm dịch vụ tăng tương tác"
          className="h-11 w-full rounded-xl border border-slate-800 bg-[#0b1324] pl-11 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Platform Selector Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
        <button
          type="button"
          onClick={() => onSelectBrandSlug("all")}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border px-3.5 py-4 text-center transition ${
            selectedBrandSlug === "all"
              ? "border-blue-500 bg-blue-600/15 shadow-sm shadow-blue-500/20"
              : "border-slate-800/90 bg-[#0b1324] hover:border-slate-700"
          }`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <LayoutGrid className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold text-white">Tất cả</span>
          <span className="text-xs text-slate-400">
            {totalServices} dịch vụ
          </span>
        </button>

        {brands.map((brand) => {
          const active = selectedBrandSlug === brand.slug;
          return (
            <button
              key={brand.id}
              type="button"
              onClick={() => onSelectBrandSlug(brand.slug)}
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border px-3.5 py-4 text-center transition ${
                active
                  ? "border-blue-500 bg-blue-600/15 shadow-sm shadow-blue-500/20"
                  : "border-slate-800/90 bg-[#0b1324] hover:border-slate-700"
              }`}
            >
              <BrandMark
                name={brand.name}
                color={brand.color}
                badgeText={brand.badgeText}
                logoUrl={brand.logoUrl}
                size="lg"
              />
              <span className="truncate text-sm font-bold text-white">
                {brand.name}
              </span>
              <span className="text-xs text-slate-400">
                {brand.products.length} dịch vụ
              </span>
            </button>
          );
        })}
      </div>

      {/* Grouped Service Cards */}
      {visibleBrands.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-10 text-center text-sm text-slate-400">
          Không tìm thấy dịch vụ phù hợp với từ khóa &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="space-y-7">
          {visibleBrands.map(({ brand, products }) => {
            const subGroupMap = new Map<string, ProductDTO[]>();
            for (const p of products) {
              const sg = p.subGroup?.trim() || "Dịch vụ phổ biến";
              const arr = subGroupMap.get(sg) ?? [];
              arr.push(p);
              subGroupMap.set(sg, arr);
            }

            return (
              <section key={brand.id} className="space-y-4">
                <div className="flex items-center gap-3">
                  <BrandMark
                    name={brand.name}
                    color={brand.color}
                    badgeText={brand.badgeText}
                    logoUrl={brand.logoUrl}
                    size="md"
                  />
                  <h2 className="text-lg font-extrabold text-white">
                    {brand.name}
                  </h2>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                    {products.length}
                  </span>
                </div>

                {Array.from(subGroupMap.entries()).map(([subGroup, items]) => (
                  <div key={subGroup} className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
                      <span>{subGroup}</span>
                      <span className="text-xs text-slate-500">{items.length}</span>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                      {items.map((product) => {
                        const meta = parseProductMeta<SmmServiceMeta>(
                          product.metadata
                        );
                        const badgeTags = product.badge
                          ? product.badge
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean)
                          : [];
                        const isFav = Boolean(favorites[product.id]);

                        return (
                          <div
                            key={product.id}
                            onClick={() => onSelectProduct(product, brand)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSelectProduct(product, brand);
                              }
                            }}
                            className="group flex cursor-pointer items-start justify-between gap-3.5 rounded-2xl border border-slate-800/90 bg-[#0b1324] p-4 sm:p-5 transition hover:border-blue-500/50 hover:bg-[#0f1a31]"
                          >
                            <div className="flex min-w-0 items-start gap-3.5">
                              <BrandMark
                                name={brand.name}
                                color={brand.color}
                                badgeText={brand.badgeText}
                                logoUrl={brand.logoUrl}
                                size="lg"
                              />
                              <div className="min-w-0">
                                <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-100 group-hover:text-white">
                                  {product.name}
                                </h3>
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                                  <span>
                                    từ{" "}
                                    <strong className="text-slate-100">
                                      {formatVnd(product.price)}/1K
                                    </strong>
                                  </span>
                                  {meta.serverCount ? (
                                    <span className="text-slate-500">
                                      • {meta.serverCount} máy chủ
                                    </span>
                                  ) : null}
                                </div>
                                {badgeTags.length > 0 && (
                                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                    {badgeTags.map((tag) => (
                                      <span
                                        key={tag}
                                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                          tag.toLowerCase().includes("hot")
                                            ? "bg-amber-500/15 text-amber-300"
                                            : "bg-blue-500/15 text-blue-300"
                                        }`}
                                      >
                                        {tag.toLowerCase().includes("hot") && (
                                          <Flame className="h-3 w-3" />
                                        )}
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label="Yêu thích dịch vụ"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFavorites((prev) => ({
                                  ...prev,
                                  [product.id]: !prev[product.id],
                                }));
                              }}
                              className={`shrink-0 cursor-pointer rounded-lg p-1 transition ${
                                isFav
                                  ? "text-amber-400"
                                  : "text-slate-600 hover:text-slate-300"
                              }`}
                            >
                              <Star
                                className="h-4 w-4"
                                fill={isFav ? "currentColor" : "none"}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Giao diện Auto MXH (Platform Filter Pills + Action Service Cards)
 */
export function AutoMxhCategoryView({
  brands,
  selectedBrandSlug,
  onSelectBrandSlug,
  onSelectProduct,
}: ViewCommonProps) {
  const visibleBrands = useMemo(
    () =>
      selectedBrandSlug === "all"
        ? brands
        : brands.filter((b) => b.slug === selectedBrandSlug),
    [brands, selectedBrandSlug]
  );

  return (
    <div className="space-y-6">
      {/* Pill Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onSelectBrandSlug("all")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            selectedBrandSlug === "all"
              ? "border-blue-500 bg-blue-600/20 text-white shadow-sm shadow-blue-500/20"
              : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700 hover:text-white"
          }`}
        >
          <Zap className="h-4 w-4 text-blue-400" />
          <span>Tất cả</span>
        </button>

        {brands.map((brand) => {
          const active = selectedBrandSlug === brand.slug;
          return (
            <button
              key={brand.id}
              type="button"
              onClick={() => onSelectBrandSlug(brand.slug)}
              className={`inline-flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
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
            </button>
          );
        })}
      </div>

      {/* Action Service Cards grouped by Platform */}
      <div className="space-y-7">
        {visibleBrands.map((brand) => (
          <section key={brand.id} className="space-y-3.5">
            <div className="flex items-center gap-3">
              <BrandMark
                name={brand.name}
                color={brand.color}
                badgeText={brand.badgeText}
                logoUrl={brand.logoUrl}
                size="md"
              />
              <h2 className="text-base font-extrabold text-white sm:text-lg">
                {brand.name}
              </h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                {brand.products.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {brand.products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onSelectProduct(product, brand)}
                  className="group flex cursor-pointer items-center justify-between gap-3.5 rounded-2xl border border-slate-800/90 bg-[#0b1324] px-5 py-4.5 text-left transition hover:border-blue-500/60 hover:bg-[#0f1a31]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <BrandMark
                      name={brand.name}
                      color={brand.color}
                      badgeText={brand.badgeText}
                      logoUrl={brand.logoUrl}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="line-clamp-2 text-[13px] font-bold leading-snug text-slate-100 group-hover:text-white sm:text-sm">
                        {product.name}
                      </div>
                      {product.price > 0 ? (
                        <div className="mt-1 text-xs font-semibold text-emerald-400">
                          {formatVnd(product.price)}
                        </div>
                      ) : product.badge ? (
                        <div className="mt-1 text-xs font-medium text-sky-400">
                          {product.badge}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-blue-400" />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/**
 * Giao diện Kho Kênh TikTok (Multi-filter Channel Marketplace)
 */
export function TikTokShopCategoryView({
  brands,
  onSelectProduct,
}: {
  brands: BrandDTO[];
  onSelectProduct: (product: ProductDTO, brand: BrandDTO) => void;
}) {
  const [query, setQuery] = useState("");
  const [nicheFilter, setNicheFilter] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [followRange, setFollowRange] = useState("all");
  const [sortBy, setSortBy] = useState<"price-asc" | "price-desc" | "follow-desc">("price-asc");
  const [onlyLiveNormal, setOnlyLiveNormal] = useState(false);
  const [onlyShopOpen, setOnlyShopOpen] = useState(false);
  const [previewData, setPreviewData] = useState<{
    title: string;
    images: string[];
  } | null>(null);

  const allItems = useMemo(() => {
    const items: Array<{
      product: ProductDTO;
      brand: BrandDTO;
      meta: TikTokChannelMeta;
    }> = [];
    for (const brand of brands) {
      for (const product of brand.products) {
        items.push({
          product,
          brand,
          meta: parseProductMeta<TikTokChannelMeta>(product.metadata),
        });
      }
    }
    return items;
  }, [brands]);

  const niches = useMemo(() => {
    const map = new Map<string, number>();
    for (const { product } of allItems) {
      const n = product.subGroup?.trim() || "Tổng hợp";
      map.set(n, (map.get(n) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allItems.filter(({ product, meta }) => {
      const niche = product.subGroup?.trim() || "Tổng hợp";
      const followers = Number(meta.followers ?? 0);
      const handle = (meta.handle ?? "").toLowerCase();

      if (nicheFilter !== "all" && niche !== nicheFilter) return false;
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !niche.toLowerCase().includes(q) &&
        !handle.includes(q)
      ) {
        return false;
      }
      if (priceRange === "under500" && product.price >= 500000) return false;
      if (
        priceRange === "500to1m" &&
        (product.price < 500000 || product.price > 1000000)
      ) {
        return false;
      }
      if (priceRange === "over1m" && product.price <= 1000000) return false;

      if (followRange === "under2k" && followers >= 2000) return false;
      if (followRange === "2kto5k" && (followers < 2000 || followers > 5000)) {
        return false;
      }
      if (followRange === "over5k" && followers <= 5000) return false;

      if (onlyLiveNormal && meta.liveStatus !== "Bình thường") return false;
      if (onlyShopOpen && meta.shopStatus !== "Mở") return false;

      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "price-desc") return b.product.price - a.product.price;
      if (sortBy === "follow-desc") {
        return (b.meta.followers ?? 0) - (a.meta.followers ?? 0);
      }
      return a.product.price - b.product.price;
    });

    return list;
  }, [
    allItems,
    query,
    nicheFilter,
    priceRange,
    followRange,
    sortBy,
    onlyLiveNormal,
    onlyShopOpen,
  ]);

  return (
    <div className="space-y-5">
      {/* Row 1: Search & Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề kênh, ngách, username..."
            aria-label="Tìm kênh TikTok"
            className="h-11 w-full rounded-xl border border-slate-800 bg-[#0b1324] pl-11 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "price-asc" | "price-desc" | "follow-desc")
          }
          aria-label="Sắp xếp kênh"
          className="h-11 cursor-pointer rounded-xl border border-slate-800 bg-[#0b1324] px-4 text-sm font-semibold text-slate-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="price-asc">Giá thấp đến cao</option>
          <option value="price-desc">Giá cao đến thấp</option>
          <option value="follow-desc">Follow nhiều nhất</option>
        </select>
      </div>

      {/* Row 2: Niche Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setNicheFilter("all")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition ${
            nicheFilter === "all"
              ? "border-blue-500 bg-blue-600/20 text-white"
              : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          Tất cả
        </button>

        {niches.map(([niche, count]) => (
          <button
            key={niche}
            type="button"
            onClick={() => setNicheFilter(niche)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition ${
              nicheFilter === niche
                ? "border-blue-500 bg-blue-600/20 text-white"
                : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700"
            }`}
          >
            <span>{niche}</span>
            <span className="text-xs text-slate-400">{count}</span>
          </button>
        ))}
      </div>

      {/* Row 3: Dropdowns & Toggles */}
      <div className="flex flex-wrap items-center gap-2.5">
        <select
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value)}
          aria-label="Lọc khoảng giá"
          className="h-10 cursor-pointer rounded-xl border border-slate-800 bg-[#0b1324] px-3.5 text-xs sm:text-sm text-slate-300 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">Tất cả giá</option>
          <option value="under500">Dưới 500.000 đ</option>
          <option value="500to1m">500.000 đ - 1.000.000 đ</option>
          <option value="over1m">Trên 1.000.000 đ</option>
        </select>

        <select
          value={followRange}
          onChange={(e) => setFollowRange(e.target.value)}
          aria-label="Lọc khoảng follow"
          className="h-10 cursor-pointer rounded-xl border border-slate-800 bg-[#0b1324] px-3.5 text-xs sm:text-sm text-slate-300 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">Tất cả follow</option>
          <option value="under2k">Dưới 2.000 FL</option>
          <option value="2kto5k">2.000 - 5.000 FL</option>
          <option value="over5k">Trên 5.000 FL</option>
        </select>

        <button
          type="button"
          onClick={() => setOnlyLiveNormal((v) => !v)}
          className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs sm:text-sm font-semibold transition ${
            onlyLiveNormal
              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
              : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700"
          }`}
        >
          <Radio className="h-4 w-4" />
          LIVE bình thường
        </button>

        <button
          type="button"
          onClick={() => setOnlyShopOpen((v) => !v)}
          className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs sm:text-sm font-semibold transition ${
            onlyShopOpen
              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
              : "border-slate-800 bg-[#0b1324] text-slate-300 hover:border-slate-700"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Shop đang mở
        </button>

        <span className="ml-auto text-sm font-semibold text-slate-400">
          {filteredItems.length} kênh
        </span>
      </div>

      {/* Channel Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-10 text-center text-sm text-slate-400">
          Không có kênh nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map(({ product, brand, meta }) => {
            const niche = product.subGroup?.trim() || "Tổng hợp";
            const followers = Number(meta.followers ?? 0);
            const likes = Number(meta.likes ?? 0);
            const pricePerFollow =
              followers > 0 ? Math.round(product.price / followers) : null;
            const discount = calcDiscountPercent(
              product.price,
              product.originalPrice
            );
            const isSold =
              product.stockStatus === "OUT_OF_STOCK" ||
              (product.stockCount !== null && product.stockCount <= 0);
            const imgs = Array.isArray(meta.images) ? meta.images : [];
            const cover = imgs[0] || "";

            return (
              <div
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b1324] transition hover:border-slate-700"
              >
                {/* Thumbnail Preview */}
                <div
                  onClick={() => {
                    if (imgs.length > 0) {
                      setPreviewData({ title: product.name, images: imgs });
                    }
                  }}
                  className={`relative aspect-[16/10] w-full overflow-hidden bg-[#070d1a] ${
                    imgs.length > 0 ? "cursor-pointer" : ""
                  }`}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                      <ImageIcon className="h-9 w-9" />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur-sm">
                    {niche}
                  </span>

                  {discount !== null && discount > 0 && (
                    <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white">
                      -{discount}%
                    </span>
                  )}

                  {imgs.length > 0 && (
                    <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-md bg-slate-950/80 px-2 py-0.5 text-xs font-semibold text-slate-200">
                      <ImageIcon className="h-3.5 w-3.5" />
                      {imgs.length}
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="truncate text-base font-bold text-white">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {meta.handle || "@tiktok"}
                  </p>

                  {/* Stats */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-800/80 bg-[#080f1e] px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Users className="h-3.5 w-3.5" />
                        Follow
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold text-white">
                        {followers.toLocaleString("vi-VN")}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800/80 bg-[#080f1e] px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Heart className="h-3.5 w-3.5" />
                        Tim
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold text-white">
                        {likes.toLocaleString("vi-VN")}
                      </div>
                    </div>
                  </div>

                  {/* Shop & LIVE Status */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        meta.shopStatus === "Mở"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : meta.shopStatus === "Lỗi"
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      <ShoppingBag className="h-3 w-3" />
                      Shop - {meta.shopStatus || "Không có"}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        meta.liveStatus === "Bình thường"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      <Radio className="h-3 w-3" />
                      LIVE - {meta.liveStatus || "Bình thường"}
                    </span>
                  </div>

                  {/* Price & Action */}
                  <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-800/80 pt-3.5 mt-3.5">
                    <div>
                      <div className="text-base font-extrabold text-blue-400">
                        {formatVnd(product.price)}
                      </div>
                      {product.originalPrice &&
                        product.originalPrice > product.price && (
                          <div className="text-xs text-slate-500 line-through">
                            {formatVnd(product.originalPrice)}
                          </div>
                        )}
                      {pricePerFollow !== null && (
                        <div className="text-xs text-slate-400">
                          ≈ {formatVnd(pricePerFollow)}/follow
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isSold}
                      onClick={() => onSelectProduct(product, brand)}
                      className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-bold transition ${
                        isSold
                          ? "cursor-not-allowed bg-slate-800 text-slate-500"
                          : "cursor-pointer bg-blue-600 text-white hover:bg-blue-500"
                      }`}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      {isSold ? "Đã bán" : "Mua"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Image Preview Lightbox */}
      {previewData && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewData(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setPreviewData(null);
          }}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#0b1324] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Preview: {previewData.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                aria-label="Đóng xem ảnh"
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              {previewData.images.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`${previewData.title} #${idx + 1}`}
                  className="max-h-[70vh] w-full rounded-xl border border-slate-800 object-contain bg-[#070d1a]"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
