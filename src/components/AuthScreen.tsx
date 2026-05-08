"use client";

import { useState } from "react";
import { loginWithEmail, registerWithEmail } from "@/lib/auth";

type AuthScreenProps = {
  onAuthSuccess: () => void;
};

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setMessage("");
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Bạn cần nhập email.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password nên có ít nhất 6 ký tự.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const { error } = await loginWithEmail(email, password);

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        setMessage("Đăng nhập thành công.");
        onAuthSuccess();
        return;
      }

      const { error } = await registerWithEmail(email, password);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setMessage(
        "Đăng ký thành công. Nếu Supabase yêu cầu xác nhận email, hãy kiểm tra email trước khi đăng nhập."
      );
      setMode("login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_420px]">
        <section>
          <div className="text-sm tracking-[0.35em] text-cyan-300">
            JLPT TRAINING SYSTEM
          </div>

          <h1 className="mt-4 text-5xl font-bold md:text-7xl">
            Login để lưu tiến độ học
          </h1>

          <p className="mt-5 max-w-2xl text-lg text-slate-400">
            Từ tuần này app chuyển từ prototype sang app thật: có tài khoản,
            database, lịch sử học và tiến độ theo từng user.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <InfoCard title="Auth" text="Email + password" />
            <InfoCard title="Database" text="Supabase" />
            <InfoCard title="Progress" text="Chuẩn bị lưu cloud" />
          </div>
        </section>

        <section className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/30">
          <div className="text-sm tracking-[0.25em] text-cyan-300">
            {mode === "login" ? "LOGIN" : "REGISTER"}
          </div>

          <h2 className="mt-2 text-3xl font-bold">
            {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
          </h2>

          <p className="mt-2 text-slate-400">
            {mode === "login"
              ? "Đăng nhập để vào dashboard học."
              : "Tạo tài khoản mới bằng email và password."}
          </p>

          <div className="mt-6 space-y-4">
            <label className="block">
              <div className="mb-2 text-sm text-slate-400">Email</div>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-300/50"
              />
            </label>

            <label className="block">
              <div className="mb-2 text-sm text-slate-400">Password</div>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                placeholder="Ít nhất 6 ký tự"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-300/50"
              />
            </label>

            {errorMessage && (
              <div className="rounded-2xl border border-red-300/15 bg-red-300/10 px-4 py-3 text-sm text-red-100">
                {errorMessage}
              </div>
            )}

            {message && (
              <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100">
                {message}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full rounded-2xl bg-cyan-300 px-5 py-4 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Đang xử lý..."
                : mode === "login"
                ? "Login"
                : "Register"}
            </button>

            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setMessage("");
                setErrorMessage("");
              }}
              className="w-full rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-300 transition hover:bg-white/5"
            >
              {mode === "login"
                ? "Chưa có tài khoản? Register"
                : "Đã có tài khoản? Login"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
      <div className="text-xs text-slate-500">{title}</div>
      <div className="mt-1 text-lg font-bold">{text}</div>
    </div>
  );
}