"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const moduleNames = [
  "Dashboard ringkasan",
  "Artikel & SEO",
  "Layanan servis",
  "Cabang & maps",
  "Pengaturan situs",
];

export default function LoginPage() {
  const router = useRouter();

  const [redirectTo, setRedirectTo] = useState("/admin");
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const next = new URLSearchParams(window.location.search).get("next");
    if (next) {
      setRedirectTo(next);
    }
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrorMessage(
          payload?.message || "Login gagal. Periksa email dan kata sandi Anda.",
        );
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setErrorMessage(
        "Tidak dapat terhubung ke server login. Pastikan backend Laravel aktif.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-gray-800 bg-gray-900 shadow-2xl">
        <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="border-b border-gray-800 p-8 lg:border-b-0 lg:border-r">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-dark">
              HP
            </div>
            <h1 className="text-3xl font-extrabold text-white">
              Admin internal berbasis{" "}
              <span className="text-primary">Next.js</span>
            </h1>
            <p className="mt-4 leading-7 text-gray-400">
              Pola lama tetap dipakai, dan autentikasi admin diarahkan ke
              Laravel API melalui proxy aman di frontend ini.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {moduleNames.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-gray-700 px-3 py-1 text-xs font-semibold text-gray-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Login admin
            </p>
            <h2 className="mt-2 text-2xl font-black text-white">
              Masuk ke dashboard admin baru
            </h2>
            <p className="mt-3 leading-7 text-gray-400">
              Jika route login Laravel belum tersedia, halaman ini akan
              menampilkan status integrasinya secara jelas.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-300">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-700 bg-dark px-4 py-3 text-white outline-none transition-colors focus:border-primary"
                  placeholder="admin@bengkelhp.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-300">
                  Kata sandi
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-700 bg-dark px-4 py-3 text-white outline-none transition-colors focus:border-primary"
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  required
                />
              </div>

              {errorMessage ? (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300">
                  {errorMessage}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex justify-center rounded-xl bg-primary px-6 py-3 font-bold text-dark transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
                <Link
                  href="/"
                  className="inline-flex justify-center rounded-xl border border-gray-700 px-6 py-3 font-bold text-gray-300 transition-colors hover:border-primary hover:text-primary"
                >
                  Kembali ke Website
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
