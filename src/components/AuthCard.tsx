"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  MessageCircle,
  Moon,
  Sparkles,
  Sun,
  Wallet,
  Zap,
} from "lucide-react";

interface AuthCardProps {
  initialMode: "login" | "register";
  storeName?: string;
  tagline?: string;
}

function SocialShowcaseGrid() {
  return (
    <div className="grid grid-cols-4 gap-3.5">
      {/* 1. Facebook */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1877F2] shadow-lg shadow-blue-950/50 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.5V21h3z" />
        </svg>
      </div>

      {/* 2. TikTok */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg shadow-black/40 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
          <path
            fill="#25F4EE"
            d="M16.6 5.8A4.3 4.3 0 0 1 13.7 2h-2.9v12.5a2.4 2.4 0 1 1-1.7-2.3V9.2a5.3 5.3 0 1 0 4.6 5.3V8.2a7.2 7.2 0 0 0 4.2 1.3V6.6c-.5 0-.9-.3-1.3-.8z"
          />
          <path
            fill="#FE2C55"
            d="M17.3 6.5A4.3 4.3 0 0 1 14.4 2.7h-2.2v12.5a2.4 2.4 0 1 1-2.4-2.4c.3 0 .5 0 .7.1V9.9a5.3 5.3 0 1 0 4.6 5.3V8.9a7.2 7.2 0 0 0 4.2 1.3V7.3c-.7 0-1.4-.3-2-.8z"
            opacity="0.85"
          />
          <path
            fill="#0F172A"
            d="M16.9 6.1A4.3 4.3 0 0 1 14 2.3h-2.5v12.5a2.4 2.4 0 1 1-1.8-2.3V9.5a5.3 5.3 0 1 0 4.6 5.3V8.5a7.2 7.2 0 0 0 4.2 1.3V6.9c-.6 0-1.1-.3-1.6-.8z"
          />
        </svg>
      </div>

      {/* 3. Instagram */}
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg shadow-pink-950/50 transition hover:-translate-y-0.5"
        style={{
          background:
            "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
        }}
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-white" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-white stroke-none" />
        </svg>
      </div>

      {/* 4. YouTube */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF0000] shadow-lg shadow-red-950/50 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
        </svg>
      </div>

      {/* 5. Telegram */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#229ED9] shadow-lg shadow-sky-950/50 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white" aria-hidden="true">
          <path d="M20.7 4.4 3.4 11.1c-1.2.5-1.2 1.2-.2 1.5l4.4 1.4 10.2-6.4c.5-.3.9-.1.6.2L10.1 15l-.3 4.6c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.4c.3-1.3-.5-1.9-2-1.2z" />
        </svg>
      </div>

      {/* 6. X */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg shadow-black/40 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#0F172A]" aria-hidden="true">
          <path d="M18.2 2.25h3.3l-7.2 8.23 8.5 11.27h-6.6l-5.2-6.8-5.9 6.8H1.8l7.7-8.8L1.3 2.25h6.8l4.7 6.2 5.4-6.2zm-1.2 17.5h1.8L7.1 4.1H5.2l11.8 15.65z" />
        </svg>
      </div>

      {/* 7. Shopee */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EE4D2D] shadow-lg shadow-orange-950/50 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-white" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 8h12l-1 12H7L6 8z" className="fill-white/15" />
          <path d="M9 8a3 3 0 0 1 6 0" />
          <path d="M14.2 12.2c-.5-.4-1.2-.6-2-.6-1.2 0-2 .6-2 1.4 0 .9.8 1.2 2 1.5 1.2.3 2.1.6 2.1 1.6 0 .9-.9 1.5-2.2 1.5-.9 0-1.7-.3-2.3-.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* 8. Threads */}
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-lg shadow-black/40 transition hover:-translate-y-0.5">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-[#0F172A]" strokeWidth="2.1" aria-hidden="true">
          <path d="M19 12a7 7 0 1 0-2.6 5.4" strokeLinecap="round" />
          <path d="M15.5 11.5a3.5 3.5 0 1 0-3.5 3.5c2 0 3.5-1.2 3.5-3.5V9.5c0 2.5.8 4 2.5 4 1 0 1.5-.7 1.5-1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

export function AuthCard({
  initialMode,
  storeName = "AI Store",
}: AuthCardProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [isLight, setIsLight] = useState(false);

  // Notice state
  const [notice, setNotice] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  // Register form state
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotResult, setForgotResult] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  function switchTab(nextMode: "login" | "register") {
    setMode(nextMode);
    setNotice(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        nextMode === "login" ? "/login" : "/register"
      );
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);

    if (!loginEmail.trim() || !loginPassword) {
      setNotice({
        text: "Vui lòng nhập đầy đủ tên đăng nhập/email và mật khẩu.",
        isError: true,
      });
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
          rememberMe,
        }),
      });
      const json = await res.json();

      if (json.success && json.data) {
        setNotice({
          text: "Đăng nhập thành công! Đang chuyển hướng...",
          isError: false,
        });
        router.push(json.data.role === "admin" ? "/admin" : "/");
        router.refresh();
        return;
      }

      setNotice({
        text: json.message || "Đăng nhập không thành công.",
        isError: true,
      });
    } catch {
      setNotice({ text: "Không thể kết nối tới máy chủ!", isError: true });
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);

    if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
      setNotice({
        text: "Vui lòng điền đầy đủ các thông tin.",
        isError: true,
      });
      return;
    }

    if (regPassword.length < 6) {
      setNotice({
        text: "Mật khẩu phải có độ dài từ 6 ký tự trở lên.",
        isError: true,
      });
      return;
    }

    setRegLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: regUsername.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });
      const json = await res.json();

      if (json.success) {
        setLoginEmail(regEmail.trim());
        setLoginPassword("");
        setRegUsername("");
        setRegEmail("");
        setRegPassword("");
        setMode("login");
        setNotice({
          text: "Đăng ký thành công! Bạn có thể đăng nhập ngay bằng tài khoản vừa tạo.",
          isError: false,
        });
        if (typeof window !== "undefined") {
          window.history.replaceState(null, "", "/login");
        }
      } else {
        setNotice({
          text: json.message || "Đăng ký không thành công.",
          isError: true,
        });
      }
    } catch {
      setNotice({
        text: "Có lỗi xảy ra khi kết nối máy chủ!",
        isError: true,
      });
    } finally {
      setRegLoading(false);
    }
  }

  async function handleForgotSubmit() {
    if (!forgotEmail.trim()) {
      setForgotResult({ text: "Vui lòng nhập email của bạn.", ok: false });
      return;
    }
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      setForgotResult({
        text: data.message || "Đã gửi yêu cầu.",
        ok: Boolean(data.success),
      });
    } catch {
      setForgotResult({ text: "Lỗi kết nối máy chủ.", ok: false });
    } finally {
      setForgotLoading(false);
    }
  }

  function fillDemoAccount(email: string, password: string, label: string) {
    switchTab("login");
    setLoginEmail(email);
    setLoginPassword(password);
    setNotice({
      text: `Đã điền tài khoản ${label}. Nhấn "Đăng nhập" để tiếp tục!`,
      isError: false,
    });
  }

  const isLogin = mode === "login";

  return (
    <div
      className={`grid min-h-screen grid-cols-1 lg:grid-cols-2 ${
        isLight ? "bg-slate-50 text-slate-900" : "bg-[#060b16] text-slate-100"
      }`}
    >
      {/* LEFT PANEL: Auth Form */}
      <div className="flex flex-col justify-between px-5 py-5 sm:px-10 sm:py-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition ${
              isLight
                ? "text-slate-600 hover:text-slate-900"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Xem dịch vụ</span>
          </Link>

          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                isLight
                  ? "border-slate-300 bg-white text-slate-700"
                  : "border-slate-800 bg-[#0b1324] text-slate-200"
              }`}
            >
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-rose-600 text-[9px] font-bold text-amber-300">
                VN
              </span>
              <span>VI</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </div>

            <button
              type="button"
              onClick={() => setIsLight((v) => !v)}
              title="Đổi chế độ Sáng / Tối"
              className={`inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs transition ${
                isLight
                  ? "border-slate-300 bg-white text-amber-500"
                  : "border-slate-700 bg-[#0e1a30] text-sky-300"
              }`}
            >
              {isLight ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Centered Auth Form */}
        <div className="mx-auto my-8 w-full max-w-[390px]">
          {/* Segmented Tab Pill */}
          <div
            className={`mb-7 grid grid-cols-2 rounded-xl border p-1 ${
              isLight
                ? "border-slate-200 bg-slate-200/70"
                : "border-slate-800/90 bg-[#0d1424]"
            }`}
          >
            <button
              type="button"
              onClick={() => switchTab("login")}
              className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition ${
                isLogin
                  ? isLight
                    ? "bg-white text-slate-900 shadow-sm"
                    : "bg-[#192338] text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchTab("register")}
              className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition ${
                !isLogin
                  ? isLight
                    ? "bg-white text-slate-900 shadow-sm"
                    : "bg-[#192338] text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Đăng ký
            </button>
          </div>

          {/* Heading */}
          <div className="mb-5">
            <h1
              className={`text-2xl font-bold tracking-tight ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              {isLogin ? "Đăng nhập" : "Đăng ký"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {isLogin
                ? "Chào mừng trở lại 👋"
                : `Tạo tài khoản ${storeName} để mua & quản lý đơn hàng`}
            </p>
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={() =>
              setNotice({
                text: "Đăng nhập Google chưa được kích hoạt. Vui lòng dùng Tên đăng nhập hoặc Email.",
                isError: true,
              })
            }
            className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border text-xs font-semibold transition ${
              isLight
                ? "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                : "border-slate-800 bg-[#0b1220] text-slate-200 hover:border-slate-700 hover:bg-[#101a2e]"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5.04c1.94 0 3.51.68 4.62 1.72l3.42-3.42C17.95 1.19 15.23 0 12 0 7.31 0 3.25 2.69 1.28 6.62l3.99 3.1C6.24 6.91 8.88 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.85-.08-1.68-.22-2.47H12v4.67h6.44c-.28 1.49-1.12 2.75-2.38 3.6v2.98h3.85c2.25-2.08 3.58-5.14 3.58-8.78z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.28A7.19 7.19 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.62H1.28A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l3.99-3.1z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.85-2.98c-1.07.72-2.45 1.15-4.1 1.15-3.12 0-5.76-1.87-6.73-4.68l-3.99 3.1C3.25 21.31 7.31 24 12 24z"
              />
            </svg>
            <span>Tiếp tục với Google</span>
          </button>

          {/* Divider */}
          <div className="my-5 flex items-center text-[11px] text-slate-500">
            <span
              className={`h-px flex-1 ${
                isLight ? "bg-slate-200" : "bg-slate-800/90"
              }`}
            />
            <span className="px-3">hoặc</span>
            <span
              className={`h-px flex-1 ${
                isLight ? "bg-slate-200" : "bg-slate-800/90"
              }`}
            />
          </div>

          {/* Notice */}
          {notice && (
            <div
              className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                notice.isError
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* Stacked Forms */}
          <div className="grid grid-cols-1 items-start">
            {/* LOGIN FORM */}
            <form
              onSubmit={handleLoginSubmit}
              aria-hidden={!isLogin}
              className={`col-start-1 row-start-1 space-y-4 transition-all duration-200 ${
                isLogin
                  ? "visible translate-y-0 opacity-100"
                  : "pointer-events-none invisible translate-y-1.5 opacity-0"
              }`}
            >
              <div>
                <label
                  htmlFor="loginEmail"
                  className={`block text-xs font-medium ${
                    isLight ? "text-slate-700" : "text-slate-300"
                  }`}
                >
                  Tên đăng nhập hoặc email
                </label>
                <input
                  id="loginEmail"
                  type="text"
                  required={isLogin}
                  disabled={!isLogin}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="khachhang@aistore.vn"
                  className={`mt-1.5 h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition focus:border-blue-500 ${
                    isLight
                      ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                      : "border-slate-800 bg-[#0b1220] text-white placeholder-slate-500"
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="loginPassword"
                    className={`block text-xs font-medium ${
                      isLight ? "text-slate-700" : "text-slate-300"
                    }`}
                  >
                    Mật khẩu
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotResult(null);
                      setForgotOpen(true);
                    }}
                    className="cursor-pointer text-xs font-medium text-blue-400 hover:underline"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative mt-1.5 flex items-center">
                  <input
                    id="loginPassword"
                    type={showLoginPwd ? "text" : "password"}
                    required={isLogin}
                    disabled={!isLogin}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••"
                    className={`h-11 w-full rounded-xl border pr-11 pl-3.5 text-sm outline-none transition focus:border-blue-500 ${
                      isLight
                        ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                        : "border-slate-800 bg-[#0b1220] text-white placeholder-slate-500"
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex={isLogin ? 0 : -1}
                    onClick={() => setShowLoginPwd((v) => !v)}
                    className="absolute right-3 cursor-pointer p-1 text-slate-400 hover:text-slate-200"
                    aria-label="Ẩn hoặc hiện mật khẩu"
                  >
                    {showLoginPwd ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 accent-blue-600"
                />
                <span>Giữ đăng nhập trên thiết bị này</span>
              </label>

              <button
                type="submit"
                disabled={loginLoading || !isLogin}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563eb] text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#1d4ed8] disabled:opacity-65"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  <span>Đăng nhập</span>
                )}
              </button>

              <p className="pt-1 text-center text-xs text-slate-400">
                Chưa có tài khoản?{" "}
                <button
                  type="button"
                  onClick={() => switchTab("register")}
                  className="cursor-pointer font-semibold text-blue-400 hover:underline"
                >
                  Đăng ký
                </button>
              </p>
            </form>

            {/* REGISTER FORM */}
            <form
              onSubmit={handleRegisterSubmit}
              aria-hidden={isLogin}
              className={`col-start-1 row-start-1 space-y-4 transition-all duration-200 ${
                !isLogin
                  ? "visible translate-y-0 opacity-100"
                  : "pointer-events-none invisible translate-y-1.5 opacity-0"
              }`}
            >
              <div>
                <label
                  htmlFor="regFullName"
                  className={`block text-xs font-medium ${
                    isLight ? "text-slate-700" : "text-slate-300"
                  }`}
                >
                  Tên đăng nhập hoặc Họ tên
                </label>
                <input
                  id="regFullName"
                  type="text"
                  required={!isLogin}
                  disabled={isLogin}
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="ngocdat1703"
                  className={`mt-1.5 h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition focus:border-blue-500 ${
                    isLight
                      ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                      : "border-slate-800 bg-[#0b1220] text-white placeholder-slate-500"
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="regEmail"
                  className={`block text-xs font-medium ${
                    isLight ? "text-slate-700" : "text-slate-300"
                  }`}
                >
                  Địa chỉ Email
                </label>
                <input
                  id="regEmail"
                  type="email"
                  required={!isLogin}
                  disabled={isLogin}
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ngocdat@gmail.com"
                  className={`mt-1.5 h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition focus:border-blue-500 ${
                    isLight
                      ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                      : "border-slate-800 bg-[#0b1220] text-white placeholder-slate-500"
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="regPassword"
                  className={`block text-xs font-medium ${
                    isLight ? "text-slate-700" : "text-slate-300"
                  }`}
                >
                  Mật khẩu (tối thiểu 6 ký tự)
                </label>
                <div className="relative mt-1.5 flex items-center">
                  <input
                    id="regPassword"
                    type={showRegPwd ? "text" : "password"}
                    required={!isLogin}
                    disabled={isLogin}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••••"
                    className={`h-11 w-full rounded-xl border pr-11 pl-3.5 text-sm outline-none transition focus:border-blue-500 ${
                      isLight
                        ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                        : "border-slate-800 bg-[#0b1220] text-white placeholder-slate-500"
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex={!isLogin ? 0 : -1}
                    onClick={() => setShowRegPwd((v) => !v)}
                    className="absolute right-3 cursor-pointer p-1 text-slate-400 hover:text-slate-200"
                    aria-label="Ẩn hoặc hiện mật khẩu"
                  >
                    {showRegPwd ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={regLoading || isLogin}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563eb] text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#1d4ed8] disabled:opacity-65"
              >
                {regLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang tạo tài khoản...</span>
                  </>
                ) : (
                  <span>Đăng ký</span>
                )}
              </button>

              <p className="pt-1 text-center text-xs text-slate-400">
                Đã có tài khoản?{" "}
                <button
                  type="button"
                  onClick={() => switchTab("login")}
                  className="cursor-pointer font-semibold text-blue-400 hover:underline"
                >
                  Đăng nhập
                </button>
              </p>
            </form>
          </div>

          {/* Quick Demo Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-slate-800/60 pt-4">
            <button
              type="button"
              onClick={() =>
                fillDemoAccount(
                  "khachhang@aistore.vn",
                  "123456",
                  "Thành viên (khachhang@aistore.vn)"
                )
              }
              className="cursor-pointer rounded-lg border border-slate-700/80 bg-[#0b1324] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              Điền nhanh Thành viên
            </button>
            <button
              type="button"
              onClick={() =>
                fillDemoAccount(
                  "admin@aistore.vn",
                  "admin123",
                  "Admin (admin@aistore.vn)"
                )
              }
              className="cursor-pointer rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-300 transition hover:bg-amber-500/20"
            >
              Điền nhanh Admin
            </button>
          </div>
        </div>

        <div className="text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} {storeName}
        </div>
      </div>

      {/* RIGHT PANEL: Futuristic Tech Globe + Brand Logo + 8 Social Icons + 3 Feature Cards */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-[#050d1e] p-10 lg:flex">
        {/* Background Image */}
        <img
          src="/images/auth-globe-bg.jpg"
          alt="AI Store Technology Network"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
        />
        {/* Subtle dark radial overlay for high contrast */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(7, 17, 38, 0.35) 0%, rgba(4, 10, 24, 0.78) 100%)",
          }}
        />

        {/* Foreground Content */}
        <div className="relative z-10 flex w-full max-w-[490px] flex-col items-center text-center">
          {/* Designed Temporary AI Store Logo */}
          <div className="mb-8 flex flex-col items-center">
            <div className="text-[10px] font-bold tracking-[0.26em] text-sky-300/90 uppercase">
              HỆ THỐNG AI & DỊCH VỤ SỐ
            </div>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 text-white shadow-lg shadow-blue-500/40">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-300 bg-clip-text text-3xl font-black tracking-tight text-transparent drop-shadow-[0_2px_10px_rgba(59,130,246,0.45)]">
                {storeName.toUpperCase()}
              </span>
            </div>
            {/* Mini colored dots matching reference logo */}
            <div className="mt-2 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            </div>
          </div>

          {/* 8 Social Platform Icons (2x4 Grid) */}
          <SocialShowcaseGrid />

          {/* 3 Glassmorphism Feature Cards */}
          <div className="mt-9 grid w-full grid-cols-3 gap-3.5">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10 px-3 py-4 text-white backdrop-blur-md transition hover:bg-white/15">
              <Zap className="h-5 w-5 text-sky-300" />
              <span className="mt-2 text-xs font-semibold">Đặt đơn tức thì</span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10 px-3 py-4 text-white backdrop-blur-md transition hover:bg-white/15">
              <Wallet className="h-5 w-5 text-sky-300" />
              <span className="mt-2 text-xs font-semibold">Nạp QR tự động</span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10 px-3 py-4 text-white backdrop-blur-md transition hover:bg-white/15">
              <Headphones className="h-5 w-5 text-sky-300" />
              <span className="mt-2 text-xs font-semibold">Hỗ trợ 24/7</span>
            </div>
          </div>
        </div>

        {/* Floating Chat Button bottom-right */}
        <Link
          href="/"
          title="Về trang dịch vụ & hỗ trợ"
          className="absolute right-6 bottom-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/40 transition hover:scale-105 hover:bg-blue-500"
        >
          <MessageCircle className="h-5 w-5" />
        </Link>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl border border-slate-700 bg-[#0b1324] p-6 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">
              Khôi phục mật khẩu
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Nhập địa chỉ email tài khoản bạn đã đăng ký.
            </p>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="ngocdat@gmail.com"
              className="mt-3.5 h-10 w-full rounded-xl border border-slate-700 bg-[#070d1a] px-3 text-sm text-white outline-none focus:border-blue-500"
            />
            {forgotResult && (
              <p
                className={`mt-2.5 text-xs leading-relaxed ${
                  forgotResult.ok ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {forgotResult.text}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={forgotLoading}
                onClick={handleForgotSubmit}
                className="cursor-pointer rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                {forgotLoading ? "Đang gửi..." : "Gửi yêu cầu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
