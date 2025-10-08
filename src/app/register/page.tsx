"use client";

import { useState, useEffect } from "react";
import { Mail, Lock, User, Phone, Home, BookOpen, GraduationCap, UserPlus, IdCard, ChevronDown } from "lucide-react";
import { toast } from "sonner";

export default function RegisterPage() {
  // Data untuk tabel users
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Data untuk tabel siswa
  const [nis, setNis] = useState("");
  const [kelas, setKelas] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [alamat, setAlamat] = useState("");
  const [telepon, setTelepon] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [jurusanList, setJurusanList] = useState([]);

  // Fetch data jurusan dari API
  useEffect(() => {
    fetchJurusan();
  }, []);

  const fetchJurusan = async () => {
    try {
      const response = await fetch("/api/auth/jurusan");
      const result = await response.json();
      
      if (result.success) {
        setJurusanList(result.data);
      }
    } catch (error) {
      console.error("Error fetching jurusan:", error);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Validasi password
    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Data users
          name,
          email,
          password,
          // Data siswa
          nis: nis || null,
          kelas: kelas || null,
          jurusan: jurusan || null,
          alamat: alamat || null,
          telepon: telepon || null,
        }),
      });

      const data = await res.json();
      
      if (!res.ok || !data.ok) {
        setError(data?.message || "Registrasi gagal");
        setLoading(false);
        return;
      }

      // Registrasi sukses
      toast.success('Register berhasil')
      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-8 px-4">
      <div className="w-full max-w-2xl bg-gradient-to-tr from-blue-100 to-purple-100 border rounded-lg p-8 shadow-xl shadow-purple-400/60 hover:shadow-blue-600/60 transition-shadow duration-300">
        <div className="flex justify-center mb-4">
          <UserPlus size={60} className="text-purple-500" />
        </div>
        <h1 className="text-2xl font-semibold mb-2 text-center">Registrasi Siswa</h1>
        <p className="text-sm text-center text-gray-600 mb-6">
          Daftarkan akun Anda untuk mengakses sistem SIMMAS
        </p>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">
            Registrasi berhasil! Mengalihkan ke halaman login...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Section: Data Akun */}
          <div className="border-b pb-4">
            <h2 className="text-lg font-medium mb-3 text-gray-700">Data Akun</h2>
            
            {/* Nama Lengkap */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Nama Lengkap <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                  placeholder="Masukkan nama lengkap"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
              </div>
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Email <span className="text-red-500">*</span>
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
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                    placeholder="Minimal 6 karakter"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Konfirmasi Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                    placeholder="Ulangi password"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Data Siswa */}
          <div>
            <h2 className="text-lg font-medium mb-3 text-gray-700">Data Siswa</h2>
            
            {/* NIS */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                NIS (Nomor Induk Siswa)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={nis}
                  onChange={(e) => setNis(e.target.value)}
                  className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                  placeholder="Masukkan NIS (opsional)"
                />
                <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
              </div>
            </div>

            {/* Kelas & Jurusan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Kelas</label>
                <div className="relative">
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="peer w-full border rounded px-3 py-2 pl-10 pr-10 focus:outline-blue-600 transition-colors duration-500 focus:ring appearance-none bg-white"
                  >
                    <option value="">Pilih Kelas</option>
                    {['XII'].map((tingkat) =>
                      ['A', 'B', 'C'].map((abjad) => (
                        <option key={`${tingkat}-${abjad}`} value={`${tingkat} ${abjad}`}>
                          {tingkat} {abjad}
                        </option>
                      ))
                    )}
                  </select>
                  <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Jurusan</label>
                <div className="relative">
                  <select
                    value={jurusan}
                    onChange={(e) => setJurusan(e.target.value)}
                    className="peer w-full border rounded px-3 py-2 pl-10 pr-10 focus:outline-blue-600 transition-colors duration-500 focus:ring appearance-none bg-white"
                  >
                    <option value="">Pilih Jurusan</option>
                    {jurusanList.map((jurusanItem) => (
                      <option key={jurusanItem.id} value={jurusanItem.jurusan}>
                        {jurusanItem.jurusan}
                      </option>
                    ))}
                  </select>
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                </div>
              </div>
            </div>

            {/* Alamat */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Alamat</label>
              <div className="relative">
                <textarea
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  rows={3}
                  className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                  placeholder="Masukkan alamat lengkap"
                />
                <Home className="absolute left-3 top-3 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
              </div>
            </div>

            {/* Telepon */}
            <div>
              <label className="block text-sm font-medium mb-1">Nomor Telepon/HP</label>
              <div className="relative">
                <input
                  type="tel"
                  value={telepon}
                  onChange={(e) => setTelepon(e.target.value)}
                  className="peer w-full border rounded px-3 py-2 pl-10 focus:outline-blue-600 transition-colors duration-500 focus:ring"
                  placeholder="08xxxxxxxxxx"
                />
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-blue-500 transition-colors duration-500" size={20} />
              </div>
            </div>
          </div>

          {/* Tombol Submit */}
          <button
            type="submit"
            disabled={loading || success}
            className="w-full bg-purple-700 text-white py-2.5 rounded hover:bg-blue-700 disabled:opacity-60 transition-all duration-700 font-medium"
          >
            {loading ? "Memproses..." : success ? "Berhasil!" : "Daftar Sekarang"}
          </button>

          {/* Link ke Login */}
          <p className="text-sm text-center mt-4 text-gray-600">
            Sudah punya akun?{" "}
            <a href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Masuk di sini
            </a>
          </p>

          <p className="text-xs text-center mt-4 text-gray-500">
            Jika kamu mempunyai kendala? Silahkan kontak pembimbing Anda
          </p>
        </form>
      </div>
    </div>
  );
}