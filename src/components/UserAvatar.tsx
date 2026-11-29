"use client";

import { BadgeCheck } from "lucide-react";

export const AVATAR_PRESETS = [
  { id: "preset:blue", label: "Xanh dương", bg: "from-blue-500 to-indigo-600" },
  { id: "preset:cyan", label: "Xanh ngọc", bg: "from-cyan-500 to-blue-600" },
  { id: "preset:emerald", label: "Lục bảo", bg: "from-emerald-500 to-teal-600" },
  { id: "preset:violet", label: "Tím Neon", bg: "from-violet-500 to-purple-600" },
  { id: "preset:amber", label: "Vàng hổ phách", bg: "from-amber-500 to-orange-600" },
  { id: "preset:rose", label: "Hồng ruby", bg: "from-rose-500 to-pink-600" },
];

export function VerifiedBadge({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span title="Tài khoản đã xác minh Tick xanh" className="inline-flex shrink-0">
      <BadgeCheck className={`${className} text-sky-400`} />
    </span>
  );
}

export function UserAvatar({
  username,
  fullName,
  avatar,
  size = "md",
}: {
  username: string;
  fullName?: string;
  avatar?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizeClass =
    size === "sm"
      ? "h-7 w-7 text-xs"
      : size === "lg"
      ? "h-12 w-12 text-base"
      : size === "xl"
      ? "h-16 w-16 text-xl"
      : "h-9 w-9 text-sm";

  const label = ((fullName || username || "U").trim().slice(0, size === "xl" ? 2 : 1)).toUpperCase();

  if (avatar && /^https?:\/\//i.test(avatar)) {
    return (
      <img
        src={avatar}
        alt={username}
        className={`${sizeClass} shrink-0 rounded-full border border-slate-700 object-cover bg-slate-900`}
      />
    );
  }

  const preset = AVATAR_PRESETS.find((p) => p.id === avatar);
  const gradient = preset ? preset.bg : "from-blue-600 to-indigo-700";

  return (
    <span
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br ${gradient} font-bold text-white select-none`}
    >
      {label}
    </span>
  );
}
