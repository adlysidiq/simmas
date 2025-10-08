// src/app/login/page.tsx
"use client";

import { useState } from "react";
import { Mail, Lock, LogIn } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data?.message || "Login gagal");
        setLoading(false);
        return;
      }

      // login sukses. Redirect ke halaman dashboard (ubah sesuai rute)
      window.location.href = "/apps/dashboard";
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen purple-100 flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md bg-gradient-to-tr from-blue-100 to-purple-100 border rounded-lg p-8 shadow-xl shadow-purple-400/60 hover:shadow-blue-600/60 transition-shadow duration-300">
        <div className="flex justify-center mb-4">
          <LogIn size={60} className="text-purple-500" />
        </div>
        <h1 className="text-2xl font-semibold mb-6 text-center">Masuk</h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Email Simmas
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                placeholder="email@domain.com"
              />
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500"
                size={25}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                placeholder="••••••••"
              />
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500"
                size={25}
              />
            </div>
          </div>

          {/* Tombol */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded bg-purple-700 hover:bg-blue-700 disabled:opacity-60 transition-bg duration-700"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
          <p className="text-sm text-center mt-6 text-gray-600">
            Belum punya akun?{" "}
            <a
              href="/register"
              className="text-blue-600 hover:text-purple-700 font-medium transition-colors duration-300"
            >
              Daftar di sini
            </a>{" "}
            atau kontak pembimbing jika ada kendala
          </p>
        </form>
      </div>  
    </div>
  );
}
