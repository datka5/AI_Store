"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { formatVnd } from "@/lib/format";
import type { BrandDTO, CategoryDTO, ProductDTO } from "@/types/store";

interface SearchHit {
  category: CategoryDTO;
  brand: BrandDTO;
  product: ProductDTO;
}

interface SearchCommandModalProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryDTO[];
  onSelectProduct: (hit: SearchHit) => void;
}

export function SearchCommandModal({
  open,
  onClose,
  categories,
  onSelectProduct,
}: SearchCommandModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const allHits = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = [];
    for (const cat of categories) {
      for (const brand of cat.brands) {
        for (const product of brand.products) {
          items.push({ category: cat, brand, product });
        }
      }
    }
    return items;
  }, [categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allHits.slice(0, 12);
    return allHits
      .filter((item) => {
        const haystack =
          `${item.category.name} ${item.brand.name} ${item.product.name} ${item.product.features} ${item.product.warranty}`.toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 20);
  }, [allHits, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1324] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên gói, hãng AI (ChatGPT, Cursor, Claude...), mô tả..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-md border border-slate-700 px-1.5 py-0.5 text-[11px] text-slate-400 hover:text-white"
          >
            ESC
          </button>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white sm:hidden"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Không tìm thấy dịch vụ nào khớp với &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((hit) => (
                <button
                  key={hit.product.id}
                  onClick={() => {
                    onSelectProduct(hit);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-800/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <BrandMark
                      name={hit.brand.name}
                      color={hit.brand.color}
                      badgeText={hit.brand.badgeText}
                      logoUrl={hit.brand.logoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-100">
                        {hit.product.name}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {hit.category.name} • {hit.brand.name}
                        {hit.product.warranty ? ` • ${hit.product.warranty}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-emerald-400">
                      {formatVnd(hit.product.price)}
                    </p>
                    {hit.product.originalPrice &&
                      hit.product.originalPrice > hit.product.price && (
                        <p className="text-[11px] text-slate-500 line-through">
                          {formatVnd(hit.product.originalPrice)}
                        </p>
                      )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
