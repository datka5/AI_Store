"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BadgeCheck,
  BarChart3,
  Briefcase,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Save,
  Send,
  Trophy,
  Wallet,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  AVATAR_PRESETS,
  UserAvatar,
  VerifiedBadge,
} from "@/components/UserAvatar";
import { formatVnd } from "@/lib/format";
import type {
  CategoryDTO,
  MemberTierInfo,
  SessionUser,
  ShopConfigDTO,
} from "@/types/store";

interface ProfileClientProps {
  config: ShopConfigDTO;
  categories: CategoryDTO[];
  initialUser: SessionUser;
  tier: MemberTierInfo;
}

export function ProfileClient({
  config,
  categories,
  initialUser,
  tier,
}: ProfileClientProps) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser>(initialUser);
  const [editingInfo, setEditingInfo] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState(
    initialUser.avatar.startsWith("http") ? initialUser.avatar : ""
  );

  const [infoForm, setInfoForm] = useState({
    fullName: initialUser.fullName,
    phone: initialUser.phone,
    telegram: initialUser.telegram,
    occupation: initialUser.occupation,
    hometown: initialUser.hometown,
  });
  const [infoSaving, setInfoSaving] = useState(false);
  const [infoMsg, setInfoMsg] = useState<{ text: string; ok: boolean } | null>(
    null
  );

  // Password form
  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPwd, setShowPwd] = useState({
    cur: false,
    next: false,
    confirm: false,
  });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ text: string; ok: boolean } | null>(
    null
  );

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setInfoSaving(true);
    setInfoMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(infoForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setInfoMsg({
          text: data.error || "Không thể cập nhật hồ sơ",
          ok: false,
        });
        return;
      }
      setUser(data.user);
      setEditingInfo(false);
      setInfoMsg({ text: "Đã lưu thông tin cá nhân!", ok: true });
      router.refresh();
    } catch {
      setInfoMsg({ text: "Lỗi kết nối máy chủ", ok: false });
    } finally {
      setInfoSaving(false);
    }
  }

  async function selectAvatar(avatarValue: string) {
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: avatarValue }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setAvatarModalOpen(false);
        router.refresh();
      }
    } catch {
      // ignore
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg(null);
    setPwdSaving(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pwdForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdMsg({ text: data.error || "Đổi mật khẩu thất bại", ok: false });
        return;
      }
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwdMsg({ text: "Đổi mật khẩu thành công!", ok: true });
    } catch {
      setPwdMsg({ text: "Lỗi kết nối máy chủ", ok: false });
    } finally {
      setPwdSaving(false);
    }
  }

  return (
    <AppShell
      config={config}
      categories={categories}
      currentUser={user}
      pageTitle="Hồ sơ"
    >
      <div className="mx-auto max-w-5xl space-y-5 text-slate-100">
        {/* Top Profile Banner Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1324]">
          <div className="h-16 bg-gradient-to-r from-blue-600/35 via-indigo-600/25 to-cyan-500/20" />
          <div className="flex flex-col justify-between gap-4 px-5 pb-5 sm:flex-row sm:items-end">
            <div className="-mt-8 flex items-end gap-4">
              <div className="relative">
                <UserAvatar
                  username={user.username}
                  fullName={user.fullName}
                  avatar={user.avatar}
                  size="xl"
                />
                <button
                  onClick={() => setAvatarModalOpen(true)}
                  title="Đổi ảnh đại diện"
                  className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-blue-600 text-white shadow hover:bg-blue-500"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-white sm:text-xl">
                    {user.fullName || user.username}
                  </h1>
                  {user.isVerified && <VerifiedBadge className="h-5 w-5" />}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>@{user.username}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-300">
                    {tier.currentTier}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#070d1a] px-4 py-2.5">
              <Wallet className="h-5 w-5 text-blue-400" />
              <div>
                <div className="text-[11px] text-slate-400">Số dư</div>
                <div className="text-base font-extrabold text-white">
                  {formatVnd(user.balance)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Quick Shortcut Cards */}
        <section className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <Link
            href="/account"
            className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#0b1324] p-4 transition hover:border-slate-700 hover:bg-[#0f1930]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  Thông tin tài khoản
                </div>
                <div className="text-xs text-slate-400">
                  Nạp, chi tiêu và đơn hàng của bạn
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-500" />
          </Link>

          <Link
            href="/account"
            className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#0b1324] p-4 transition hover:border-slate-700 hover:bg-[#0f1930]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  Hạng {tier.currentTier}
                </div>
                <div className="text-xs text-slate-400">
                  Xem mốc lên hạng và quyền lợi
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-500" />
          </Link>

          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#0b1324] p-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  user.isVerified
                    ? "bg-sky-500/15 text-sky-400"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Tick xanh</div>
                <div
                  className={`text-xs ${
                    user.isVerified ? "text-sky-400" : "text-slate-400"
                  }`}
                >
                  {user.isVerified ? "Đã kích hoạt" : "Chưa kích hoạt"}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Personal Info Section */}
        <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              Thông tin cá nhân
            </h2>
            {!editingInfo ? (
              <button
                onClick={() => {
                  setInfoMsg(null);
                  setEditingInfo(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-600 hover:text-white"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Chỉnh sửa
              </button>
            ) : (
              <button
                onClick={() => setEditingInfo(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Hủy
              </button>
            )}
          </div>

          {infoMsg && (
            <div
              className={`mt-3 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                infoMsg.ok
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300"
              }`}
            >
              {infoMsg.text}
            </div>
          )}

          {editingInfo ? (
            <form onSubmit={saveProfile} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-slate-400">
                    Tên hiển thị
                  </label>
                  <input
                    type="text"
                    value={infoForm.fullName}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, fullName: e.target.value })
                    }
                    placeholder="Nguyễn Ngọc Đạt"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">
                    Liên hệ (SĐT / Zalo)
                  </label>
                  <input
                    type="text"
                    value={infoForm.phone}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, phone: e.target.value })
                    }
                    placeholder="09xx xxx xxx"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">
                    Telegram
                  </label>
                  <input
                    type="text"
                    value={infoForm.telegram}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, telegram: e.target.value })
                    }
                    placeholder="@username"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">
                    Nghề nghiệp
                  </label>
                  <input
                    type="text"
                    value={infoForm.occupation}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, occupation: e.target.value })
                    }
                    placeholder="Lập trình viên, MMO..."
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">
                    Quê quán
                  </label>
                  <input
                    type="text"
                    value={infoForm.hometown}
                    onChange={(e) =>
                      setInfoForm({ ...infoForm, hometown: e.target.value })
                    }
                    placeholder="Đà Nẵng, Hà Nội..."
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={infoSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {infoSaving ? "Đang lưu..." : "Lưu thông tin"}
              </button>
            </form>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-xs text-slate-500">Email</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {user.email}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-xs text-slate-500">Liên hệ</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {user.phone || "Chưa cập nhật"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Send className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-xs text-slate-500">Telegram</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {user.telegram || "Chưa cập nhật"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Briefcase className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-xs text-slate-500">Nghề nghiệp</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {user.occupation || "Chưa cập nhật"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-xs text-slate-500">Quê quán</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {user.hometown || "Chưa cập nhật"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-xs text-slate-500">Ngày tham gia</div>
                  <div className="text-sm font-semibold text-slate-200">
                    {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Change Password Section */}
        <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <KeyRound className="h-4 w-4 text-blue-400" />
            <h2>Đổi mật khẩu</h2>
          </div>

          {pwdMsg && (
            <div
              className={`mt-3 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                pwdMsg.ok
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300"
              }`}
            >
              {pwdMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-400">
                  Mật khẩu hiện tại
                </label>
                <div className="relative mt-1 flex items-center">
                  <input
                    type={showPwd.cur ? "text" : "password"}
                    required
                    value={pwdForm.currentPassword}
                    onChange={(e) =>
                      setPwdForm({
                        ...pwdForm,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder="Nhập mật khẩu hiện tại"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] pr-10 pl-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPwd((s) => ({ ...s, cur: !s.cur }))
                    }
                    className="absolute right-3 text-slate-400 hover:text-white"
                  >
                    {showPwd.cur ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400">
                  Mật khẩu mới
                </label>
                <div className="relative mt-1 flex items-center">
                  <input
                    type={showPwd.next ? "text" : "password"}
                    required
                    minLength={6}
                    value={pwdForm.newPassword}
                    onChange={(e) =>
                      setPwdForm({ ...pwdForm, newPassword: e.target.value })
                    }
                    placeholder="Ít nhất 6 ký tự"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] pr-10 pl-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPwd((s) => ({ ...s, next: !s.next }))
                    }
                    className="absolute right-3 text-slate-400 hover:text-white"
                  >
                    {showPwd.next ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400">
                  Xác nhận mật khẩu mới
                </label>
                <div className="relative mt-1 flex items-center">
                  <input
                    type={showPwd.confirm ? "text" : "password"}
                    required
                    minLength={6}
                    value={pwdForm.confirmPassword}
                    onChange={(e) =>
                      setPwdForm({
                        ...pwdForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Nhập lại mật khẩu mới"
                    className="h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] pr-10 pl-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPwd((s) => ({ ...s, confirm: !s.confirm }))
                    }
                    className="absolute right-3 text-slate-400 hover:text-white"
                  >
                    {showPwd.confirm ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={pwdSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {pwdSaving ? "Đang cập nhật..." : "Đổi mật khẩu"}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Avatar Picker Modal */}
      {avatarModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setAvatarModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0b1324] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Đổi ảnh đại diện
              </h3>
              <button
                onClick={() => setAvatarModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <div className="mb-2 text-xs text-slate-400">
                Chọn màu đại diện có sẵn
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {AVATAR_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectAvatar(p.id)}
                    className={`flex items-center gap-2 rounded-xl border p-2 text-left text-xs ${
                      user.avatar === p.id
                        ? "border-blue-500 bg-blue-500/15 text-white"
                        : "border-slate-800 bg-[#070d1a] text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full bg-gradient-to-br ${p.bg}`}
                    />
                    <span className="truncate">{p.label}</span>
                    {user.avatar === p.id && (
                      <Check className="ml-auto h-3.5 w-3.5 text-blue-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-slate-800 pt-4">
              <label className="block text-xs text-slate-400">
                Hoặc dán URL ảnh đại diện (https://...)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="url"
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="flex-1 rounded-xl border border-slate-700 bg-[#070d1a] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => selectAvatar(customAvatarUrl)}
                  className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Lưu URL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
