// src/components/dudi/TambahDudiModal.tsx
"use client";

import { useState, useEffect } from "react";
import { X, Building2, Plus } from "lucide-react";
import { toast } from "sonner";

interface TambahDudiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface DudiFormData {
  nama_perusahaan: string;
  alamat: string;
  telepon: string;
  email: string;
  penanggung_jawab: string;
  status: "aktif" | "nonaktif" | "pending";
  kategori: string;
  tentang_perusahaan: string;
  kouta: string;
  guru_pembimbing: string;
}

interface Kategori {
  id: number;
  nama: string;
}

interface Guru {
  id: number;
  nama: string;
  nip: string | null;
}

export default function TambahDudiModal({
  isOpen,
  onClose,
  onSuccess,
}: TambahDudiModalProps) {
  const [formData, setFormData] = useState<DudiFormData>({
    nama_perusahaan: "",
    alamat: "",
    telepon: "",
    email: "",
    penanggung_jawab: "",
    status: "aktif",
    kategori: "",
    tentang_perusahaan: "",
    kouta: "",
    guru_pembimbing: "",
  });
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<DudiFormData>>({});

  // Fetch kategori dan guru dari API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch kategori
        const kategoriResponse = await fetch("/api/auth/kategori");
        if (kategoriResponse.ok) {
          const kategoriData = await kategoriResponse.json();
          setKategoriList(kategoriData);
        }

        // Fetch guru
        const guruResponse = await fetch("/api/guru/dropdown");
        if (guruResponse.ok) {
          const guruData = await guruResponse.json();
          if (guruData.ok) {
            setGuruList(guruData.data);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: Partial<DudiFormData> = {};

    if (!formData.nama_perusahaan.trim()) {
      newErrors.nama_perusahaan = "Nama perusahaan wajib diisi";
    }

    if (!formData.telepon.trim()) {
      newErrors.telepon = "Telepon wajib diisi";
    } else if (!/^[\d+\-\s()]+$/.test(formData.telepon)) {
      newErrors.telepon = "Format telepon tidak valid";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email wajib diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Format email tidak valid";
    }

    if (!formData.kategori.trim()) {
      newErrors.kategori = "Kategori wajib diisi";
    }

    if (!formData.guru_pembimbing) {
      newErrors.guru_pembimbing = "Guru pembimbing wajib dipilih";
    }

    if (formData.kouta && !/^\d+$/.test(formData.kouta)) {
      newErrors.kouta = "Kuota harus berupa angka positif";
    } else if (formData.kouta && parseInt(formData.kouta) < 0) {
      newErrors.kouta = "Kuota tidak boleh negatif";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const submitData = {
        ...formData,
        kouta: formData.kouta ? parseInt(formData.kouta) : null,
        guru_pembimbing: parseInt(formData.guru_pembimbing),
      };

      const response = await fetch("/api/auth/dudi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal menambah DUDI");
      }

      // Reset form
      setFormData({
        nama_perusahaan: "",
        alamat: "",
        telepon: "",
        email: "",
        penanggung_jawab: "",
        status: "aktif",
        kategori: "",
        tentang_perusahaan: "",
        kouta: "",
        guru_pembimbing: "",
      });
      setErrors({});
      toast.success("DUDI berhasil ditambahkan");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error adding DUDI:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menambah DUDI. Silakan coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof DudiFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Tambah DUDI Baru
              </h2>
              <p className="text-sm text-gray-600">
                Isi data Dunia Usaha dan Industri
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6 overflow-y-auto max-h-[60vh]"
        >
          {/* Nama Perusahaan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Perusahaan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.nama_perusahaan}
              onChange={(e) => handleChange("nama_perusahaan", e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.nama_perusahaan ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Masukkan nama perusahaan"
            />
            {errors.nama_perusahaan && (
              <p className="mt-1 text-sm text-red-600">
                {errors.nama_perusahaan}
              </p>
            )}
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.kategori}
              onChange={(e) => handleChange("kategori", e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.kategori ? "border-red-300" : "border-gray-300"
              }`}
            >
              <option value="">Pilih Kategori</option>
              {kategoriList.map((kategori) => (
                <option key={kategori.id} value={kategori.nama}>
                  {kategori.nama}
                </option>
              ))}
            </select>
            {errors.kategori && (
              <p className="mt-1 text-sm text-red-600">{errors.kategori}</p>
            )}
          </div>

          {/* Guru Pembimbing */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guru Pembimbing <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.guru_pembimbing}
              onChange={(e) => handleChange("guru_pembimbing", e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.guru_pembimbing ? "border-red-300" : "border-gray-300"
              }`}
            >
              <option value="">Pilih Guru Pembimbing</option>
              {guruList.map((guru) => (
                <option key={guru.id} value={guru.id}>
                  {guru.nama}
                </option>
              ))}
            </select>
            {errors.guru_pembimbing && (
              <p className="mt-1 text-sm text-red-600">
                {errors.guru_pembimbing}
              </p>
            )}
          </div>

          {/* Tentang Perusahaan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tentang Perusahaan <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.tentang_perusahaan}
              onChange={(e) =>
                handleChange("tentang_perusahaan", e.target.value)
              }
              rows={4}
              className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.tentang_perusahaan ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Deskripsi lengkap tentang perusahaan..."
            />
            {errors.tentang_perusahaan && (
              <p className="mt-1 text-sm text-red-600">
                {errors.tentang_perusahaan}
              </p>
            )}
          </div>

          {/* Alamat */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Alamat
            </label>
            <textarea
              value={formData.alamat}
              onChange={(e) => handleChange("alamat", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Masukkan alamat lengkap"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Telepon */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telepon <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.telepon}
                onChange={(e) => handleChange("telepon", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.telepon ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Contoh: 081234567890"
              />
              {errors.telepon && (
                <p className="mt-1 text-sm text-red-600">{errors.telepon}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.email ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="contoh@perusahaan.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Penanggung Jawab */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Penanggung Jawab
              </label>
              <input
                type="text"
                value={formData.penanggung_jawab}
                onChange={(e) =>
                  handleChange("penanggung_jawab", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nama penanggung jawab"
              />
            </div>

            {/* Kuota */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kuota
              </label>
              <input
                type="number"
                min="0"
                value={formData.kouta}
                onChange={(e) => handleChange("kouta", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.kouta ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Jumlah kuota (contoh: 10)"
              />
              {errors.kouta && (
                <p className="mt-1 text-sm text-red-600">{errors.kouta}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <div className="flex space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="status"
                  value="aktif"
                  checked={formData.status === "aktif"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Aktif</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="status"
                  value="nonaktif"
                  checked={formData.status === "nonaktif"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Tidak Aktif</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="status"
                  value="pending"
                  checked={formData.status === "pending"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Pending</span>
              </label>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Batal
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Menyimpan...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Tambah DUDI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}