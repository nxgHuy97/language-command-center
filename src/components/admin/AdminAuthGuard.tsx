"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { AuthScreen } from "@/components/AuthScreen";
import { getCurrentUser, listenToAuthChanges, logout } from "@/lib/auth";

type AdminAuthGuardProps = {
  children: (user: User) => ReactNode;
};

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      setAuthLoading(false);
    }

    void loadUser();

    const { data } = listenToAuthChanges((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await logout();
    setUser(null);
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 px-6 py-5 text-cyan-100">
          Đang kiểm tra đăng nhập...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthSuccess={async () => {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        }}
      />
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-6 rounded-3xl border border-cyan-300/15 bg-slate-900/90 px-5 py-4 shadow-2xl shadow-cyan-950/20">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.35em] text-cyan-300">
                Admin Area
              </div>

              <h1 className="mt-2 text-2xl font-bold">
                Question Bank Management
              </h1>

              <p className="mt-1 text-sm text-slate-400">
                Logged in as{" "}
                <span className="font-semibold text-cyan-100">
                  {user.email}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="/"
                className="rounded-2xl border border-cyan-300/20 px-5 py-3 font-bold text-cyan-100 transition hover:bg-cyan-300/10"
              >
                Dashboard
              </a>

              <button
                onClick={handleLogout}
                className="rounded-2xl border border-red-300/20 px-5 py-3 font-bold text-red-200 transition hover:bg-red-300/10"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {children(user)}
      </div>
    </main>
  );
}