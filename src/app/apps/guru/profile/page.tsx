"use client";
import React, { useState, useEffect } from "react";
import {
  User, Mail, Phone, MapPin, GraduationCap,
  CreditCard, Key, Save, Edit
} from "lucide-react";
import ModalChangePassword from "@/components/guru/ModalChangePassword";
import { toast } from "sonner";

interface Guru {
  nama: string;
  nip: string;
  alamat: string;
  telepon: string;
}

interface UserProfile {
  name: string;
  email: string;
}

interface Profile {
  guru: Guru;
  user: UserProfile;
}

interface FormData {
  name: string;
  email: string;
  nama: string;
  nip: string;
  alamat: string;
  telepon: string;
}

interface Errors {
  name?: string;
  email?: string;
  nama?: string;
  nip?: string;
  alamat?: string;
  telepon?: string;
  submit?: string;
}

export default function ProfileGuru() {
  // ✅ 3. Gunakan tipe di state
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    nama: "",
    nip: "",
    alamat: "",
    telepon: "",
  });

  const [errors, setErrors] = useState<Errors>({});


  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/guru/profile", {
        credentials: "include",
      });

      if (!response.ok) throw new Error("Gagal mengambil data");

      const result = await response.json();
      setProfile(result.data);
      setFormData({
        name: result.data.user.name || "",
        email: result.data.user.email || "",
        nama: result.data.guru.nama || "",
        nip: result.data.guru.nip || "",
        alamat: result.data.guru.alamat || "",
        telepon: result.data.guru.telepon || "",
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newErrors: Errors = {};
    if (!formData.name) newErrors.name = "Nama wajib diisi";
    if (!formData.email) newErrors.email = "Email wajib diisi";
    if (!formData.nama) newErrors.nama = "Nama guru wajib diisi";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setSaving(true);
      const response = await fetch("/api/guru/profile", {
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

  const handleCancel = () => {
    setEditing(false);
    // Reset form data to original profile data
    if (profile) {
      setFormData({
        name: profile.user.name || "",
        email: profile.user.email || "",
        nama: profile.guru.nama || "",
        nip: profile.guru.nip || "",
        alamat: profile.guru.alamat || "",
        telepon: profile.guru.telepon || "",
      });
    }
    setErrors({});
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                {profile.guru.nama.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {profile.guru.nama}
                </h1>
                <p className="text-gray-600">NIP: {profile.guru.nip}</p>
                <span className="inline-block mt-1 px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
                  Guru Pembimbing
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              {!editing ? (
                <>
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Key className="w-4 h-4" />
                    Ubah Password
                  </button>
                </>
              ) : (
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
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

          <form onSubmit={handleSubmit} className="space-y-6">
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
                    className={`w-full px-3 py-2 border rounded-lg transition-colors ${
                      editing
                        ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                        : "bg-gray-50 text-gray-500"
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
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg transition-colors ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50 text-gray-500"
                      } ${errors.email ? "border-red-500" : "border-gray-300"}`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Informasi Guru - Bagian yang diperbaiki */}
            <div className="pt-6 border-t">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Informasi Guru
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Guru <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={(e) =>
                      setFormData({ ...formData, nama: e.target.value })
                    }
                    disabled={!editing}
                    className={`w-full px-3 py-2 border rounded-lg transition-colors ${
                      editing
                        ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                        : "bg-gray-50 text-gray-500"
                    } ${errors.nama ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.nama && (
                    <p className="text-red-500 text-sm mt-1">{errors.nama}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    NIP
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.nip}
                      onChange={(e) =>
                        setFormData({ ...formData, nip: e.target.value })
                      }
                      disabled={!editing}
                      className={`w-full px-3 py-2 border rounded-lg transition-colors ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50 text-gray-500"
                      } ${errors.nip ? "border-red-500" : "border-gray-300"}`}
                    />
                    {errors.nip && (
                      <p className="text-red-500 text-sm mt-1">{errors.nip}</p>
                    )}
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
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg transition-colors ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50 text-gray-500"
                      } ${
                        errors.alamat ? "border-red-500" : "border-gray-300"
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
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg transition-colors ${
                        editing
                          ? "focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          : "bg-gray-50 text-gray-500"
                      } ${
                        errors.telepon ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {editing && (
              <div className="pt-6 border-t flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            )}
          </form>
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
