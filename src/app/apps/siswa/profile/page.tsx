"use client";
import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Building2,
  Key,
  Save,
  Edit,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

export default function ProfileSiswa() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [jurusanList, setJurusanList] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    nama: "",
    nis: "",
    kelas: "",
    jurusan: "",
    alamat: "",
    telepon: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchProfile();
    fetchJurusan();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/siswa/profile", {
        credentials: "include",
      });

      if (!response.ok) throw new Error("Gagal mengambil data");

      const result = await response.json();
      setProfile(result.data);

      // Menggunakan optional chaining untuk menghindari error jika data tidak ada
      const userData = result.data?.user || {};
      const siswaData = result.data?.siswa || {};

      setFormData({
        name: userData.name || "",
        email: userData.email || "",
        nama: siswaData.nama || "",
        nis: siswaData.nis || "",
        kelas: siswaData.kelas || "",
        jurusan: siswaData.jurusan || "",
        alamat: siswaData.alamat || "",
        telepon: siswaData.telepon || "",
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJurusan = async () => {
    try {
      const response = await fetch("/api/auth/jurusan", {
        credentials: "include",
      });

      if (!response.ok) throw new Error("Gagal mengambil data jurusan");

      const result = await response.json();
      if (result.success) {
        setJurusanList(result.data);
      }
    } catch (error) {
      console.error("Error fetching jurusan:", error);
      toast.error("Gagal memuat data jurusan");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.name) newErrors.name = "Nama wajib diisi";
    if (!formData.email) newErrors.email = "Email wajib diisi";
    if (!formData.nama) newErrors.nama = "Nama siswa wajib diisi";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setSaving(true);
      const response = await fetch("/api/siswa/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrors({ submit: result.error });
        return;
      }

      toast.success("Profile berhasil diupdate!");
      setEditing(false);
      fetchProfile();
    } catch (error) {
      setErrors({ submit: "Terjadi kesalahan. Silakan coba lagi." });
    } finally {
      setSaving(false);
    }
  };

  const handleJurusanChange = (e) => {
    const selectedJurusan = e.target.value;
    setFormData({
      ...formData,
      jurusan: selectedJurusan,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Memuat data...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-600">Gagal memuat data profile</div>
      </div>
    );
  }

  // Menggunakan optional chaining untuk menghindari error jika data tidak ada
  const siswaNama = profile?.siswa?.nama || "";
  const siswaNis = profile?.siswa?.nis || "";

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold">
                {siswaNama.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {siswaNama}
                </h1>
                <p className="text-gray-600">NIS: {siswaNis}</p>
                <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                  Siswa
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              {!editing ? (
                <>
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Key className="w-4 h-4" />
                    Ubah Password
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Batal
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Informasi Profile
          </h2>

          {errors.submit && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.submit}
            </div>
          )}

          <div className="space-y-6">
            {/* Informasi Akun */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Informasi Akun
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    disabled={!editing}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      editing
                        ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                        : "bg-gray-50"
                    } ${errors.name ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      disabled={!editing}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50"
                      } ${errors.email ? "border-red-500" : "border-gray-300"}`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Informasi Siswa */}
            <div className="pt-6 border-t">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Informasi Siswa
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Siswa <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={(e) =>
                      setFormData({ ...formData, nama: e.target.value })
                    }
                    disabled={!editing}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      editing
                        ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                        : "bg-gray-50"
                    } ${errors.nama ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.nama && (
                    <p className="text-red-500 text-sm mt-1">{errors.nama}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    NIS
                  </label>
                  <input
                    type="text"
                    value={formData.nis}
                    onChange={(e) =>
                      setFormData({ ...formData, nis: e.target.value })
                    }
                    disabled={!editing}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      editing
                        ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                        : "bg-gray-50"
                    } ${errors.name ? "border-red-500" : "border-gray-300"}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kelas
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={formData.kelas}
                      onChange={(e) =>
                        setFormData({ ...formData, kelas: e.target.value })
                      }
                      disabled={!editing}
                      className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg appearance-none ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 cursor-pointer"
                          : "bg-gray-50"
                      } ${!formData.kelas ? "text-gray-400" : ""}`}
                    >
                      <option value="">Pilih Kelas</option>
                      {["XII"].map((tingkat) =>
                        ["A", "B", "C"].map((abjad) => (
                          <option
                            key={`${tingkat}-${abjad}`}
                            value={`${tingkat} ${abjad}`}
                          >
                            {tingkat} {abjad}
                          </option>
                        ))
                      )}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Jurusan
                  </label>
                  <div className="relative">
                    <select
                      value={formData.jurusan}
                      onChange={handleJurusanChange}
                      disabled={!editing}
                      className={`w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg appearance-none ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 cursor-pointer"
                          : "bg-gray-50"
                      } ${!formData.jurusan ? "text-gray-400" : ""}`}
                    >
                      <option value="">Pilih Jurusan</option>
                      {jurusanList.map((jurusan) => (
                        <option key={jurusan.id} value={jurusan.jurusan}>
                          {jurusan.jurusan}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alamat
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <textarea
                      value={formData.alamat}
                      onChange={(e) =>
                        setFormData({ ...formData, alamat: e.target.value })
                      }
                      disabled={!editing}
                      rows={3}
                      placeholder="Alamat lengkap"
                      className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telepon
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      value={formData.telepon}
                      onChange={(e) =>
                        setFormData({ ...formData, telepon: e.target.value })
                      }
                      disabled={!editing}
                      placeholder="08xxxxxxxxxx"
                      className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {editing && (
              <div className="pt-6 border-t flex justify-end">
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Change Password */}
      {showPasswordModal && (
        <ModalChangePassword
          isOpen={showPasswordModal}
          onClose={() => setShowPasswordModal(false)}
        />
      )}
    </div>
  );
}

// Komponen ModalChangePassword tetap sama seperti sebelumnya
function ModalChangePassword({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.currentPassword)
      newErrors.currentPassword = "Password lama wajib diisi";
    if (!formData.newPassword) {
      newErrors.newPassword = "Password baru wajib diisi";
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = "Password minimal 6 karakter";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Konfirmasi password wajib diisi";
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Password tidak cocok";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      const response = await fetch("/api/siswa/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (!response.ok) {
        setErrors({ submit: result.error });
        return;
      }

      toast.success("Password berhasil diubah!");
      onClose();
    } catch (error) {
      setErrors({ submit: "Terjadi kesalahan. Silakan coba lagi." });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Ikon SVG yang sudah dikoreksi
  const EyeIcon = ({ show, className }) => (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      {show ? (
        <>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
          />
        </>
      ) : (
        <>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </>
      )}
    </svg>
  );

  const AlertCircleIcon = ({ className }) => (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Ubah Password</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            type="button"
          >
            ×
          </button>
        </div>
        <div className="p-6">
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircleIcon className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-900">
                <p className="font-semibold mb-1">Keamanan Password:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Minimal 6 karakter</li>
                  <li>Gunakan kombinasi huruf dan angka</li>
                </ul>
              </div>
            </div>
          </div>
          {errors.submit && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.submit}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password Lama <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  value={formData.currentPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      currentPassword: e.target.value,
                    })
                  }
                  className={`w-full px-3 py-2 pr-10 border rounded-lg ${
                    errors.currentPassword
                      ? "border-red-500"
                      : "border-gray-300"
                  } focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords({
                      ...showPasswords,
                      current: !showPasswords.current,
                    })
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <EyeIcon
                    show={showPasswords.current}
                    className="w-4 h-4 text-gray-400"
                  />
                </button>
              </div>
              {errors.currentPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.currentPassword}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password Baru <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  value={formData.newPassword}
                  onChange={(e) =>
                    setFormData({ ...formData, newPassword: e.target.value })
                  }
                  className={`w-full px-3 py-2 pr-10 border rounded-lg ${
                    errors.newPassword ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords({
                      ...showPasswords,
                      new: !showPasswords.new,
                    })
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <EyeIcon
                    show={showPasswords.new}
                    className="w-4 h-4 text-gray-400"
                  />
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.newPassword}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Konfirmasi Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className={`w-full px-3 py-2 pr-10 border rounded-lg ${
                    errors.confirmPassword
                      ? "border-red-500"
                      : "border-gray-300"
                  } focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords({
                      ...showPasswords,
                      confirm: !showPasswords.confirm,
                    })
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <EyeIcon
                    show={showPasswords.confirm}
                    className="w-4 h-4 text-gray-400"
                  />
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </form>
          <div className="mt-6 flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
              type="button"
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 transition-colors"
              type="button"
            >
              {loading ? "Menyimpan..." : "Ubah Password"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
