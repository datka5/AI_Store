"use client";

import {
  BadgeCheck,
  Bot,
  Cloud,
  Cpu,
  Globe,
  Layers,
  MessageCircle,
  Music,
  Package,
  Server,
  Share2,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Zap,
} from "lucide-react";

export function CategoryIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Bot":
      return <Bot className={className} />;
    case "ThumbsUp":
      return <ThumbsUp className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "BadgeCheck":
      return <BadgeCheck className={className} />;
    case "Music":
      return <Music className={className} />;
    case "MessageCircle":
      return <MessageCircle className={className} />;
    case "Server":
      return <Server className={className} />;
    case "Cloud":
      return <Cloud className={className} />;
    case "Globe":
      return <Globe className={className} />;
    case "Share2":
      return <Share2 className={className} />;
    case "Cpu":
      return <Cpu className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Package":
      return <Package className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export function BrandMark({
  name,
  color,
  badgeText,
  logoUrl,
  size = "md",
}: {
  name: string;
  color: string;
  badgeText?: string;
  logoUrl?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "sm"
      ? "h-6 w-6 text-[10px] rounded-md"
      : size === "lg"
      ? "h-11 w-11 text-xs rounded-xl"
      : "h-9 w-9 text-[11px] rounded-lg";

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        className={`${dims} shrink-0 object-cover border border-white/10 bg-slate-900`}
      />
    );
  }

  const label = (badgeText || name.slice(0, 3)).toUpperCase().slice(0, 3);

  return (
    <span
      className={`${dims} inline-flex shrink-0 items-center justify-center font-bold tracking-tight border border-white/15 shadow-sm select-none`}
      style={{
        backgroundColor: `${color}22`,
        color: color === "#e2e8f0" ? "#f8fafc" : color,
        boxShadow: `inset 0 0 12px ${color}25`,
      }}
    >
      {label}
    </span>
  );
}
