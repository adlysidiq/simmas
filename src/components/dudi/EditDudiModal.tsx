"use client";

import { useState, useEffect } from "react";
import { X, Building2, Save } from "lucide-react";
import { toast } from "sonner";

interface EditDudiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  dudiData: Dudi | null;
}

interface Dudi {
  id: string;
  nama: string;
  alamat: string;
  telepon: string;
  email?: string;
  penanggungJawab: string;
  status: string;
  kategori?: string;
  tentang_perusahaan?: string;
  koutaMagang?: number;
  guru_pembimbing?: number;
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
  kouta: number;
  guru_pembimbing: string;
}

// Tipe untuk menampung pesan error (semua properti adalah string)
type DudiFormErrors = Partial<Record<keyof DudiFormData, string>>;

interface Kategori {
  id: number;
  nama: string;
}

interface Guru {
  id: number;
  nama: string;
  nip: string | null;
}

export default function EditDudiModal({
  isOpen,
  onClose,
  onSuccess,
  dudiData,
}: EditDudiModalProps) {
  const [formData, setFormData] = useState<DudiFormData>({
    nama_perusahaan: "",
    alamat: "",
    telepon: "",
    email: "",
    penanggung_jawab: "",
    status: "aktif",
    kategori: "",
    tentang_perusahaan: "",
    kouta: 10,
    guru_pembimbing: "",
  });
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // FIX 1: Mengubah tipe state errors agar properti bisa menampung string (pesan error)
  const [errors, setErrors] = useState<DudiFormErrors>({});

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
        toast.error("Gagal memuat data kategori atau guru.");
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const convertStatusToFrontend = (
    status: string
  ): "aktif" | "nonaktif" | "pending" => {
    // Memastikan status yang dikembalikan sesuai dengan tipe frontend
    const lowerStatus = status.toLowerCase();
    if (lowerStatus === "aktif") return "aktif";
    if (lowerStatus === "nonaktif" || lowerStatus === "tidak aktif") return "nonaktif";
    return "pending";
  };

  useEffect(() => {
    if (dudiData) {
      setFormData({
        nama_perusahaan: dudiData.nama || "",
        alamat: dudiData.alamat || "",
        telepon: dudiData.telepon || "",
        email: dudiData.email || "",
        penanggung_jawab: dudiData.penanggungJawab || "",
        status: convertStatusToFrontend(dudiData.status),
        kategori: dudiData.kategori || "",
        tentang_perusahaan: dudiData.tentang_perusahaan || "",
        kouta: dudiData.koutaMagang || 0,
        // Konversi ID guru ke string untuk select input
        guru_pembimbing: dudiData.guru_pembimbing?.toString() || "",
      });
    }
  }, [dudiData]);

  const validateForm = (): boolean => {
    // FIX 1: Menggunakan DudiFormErrors untuk menampung pesan error (string)
    const newErrors: DudiFormErrors = {};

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

    // Validasi kouta
    if (formData.kouta < 0) {
      newErrors.kouta = "Kuota tidak boleh negatif";
    } else if (!Number.isInteger(formData.kouta)) {
      newErrors.kouta = "Kuota harus berupa bilangan bulat";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // FIX 3: Memastikan form divalidasi sebelum submit
    if (!validateForm()) {
      toast.error("Mohon periksa kembali input yang wajib diisi.");
      return;
    }
    
    // Guard clause untuk dudiData, meskipun sudah ada di luar fungsi
    if (!dudiData) {
      toast.error("Data DUDI tidak ditemukan.");
      return;
    }

    setIsLoading(true);
    try {
      const submitData = {
        ...formData,
        // Pastikan guru_pembimbing dikirim sebagai ID (string/number sesuai API backend)
        // Di sini kita biarkan string karena sudah di set dari select input
        guru_pembimbing: formData.guru_pembimbing,
      };

      // FIX 2: Menggunakan non-null assertion (!) pada dudiData.id
      const response = await fetch(`/api/auth/dudi/${dudiData!.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error || "Gagal mengupdate DUDI");
      }
      
      toast.success(`Data DUDI ${dudiData.nama} berhasil diupdate.`);
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal mengupdate DUDI. Silakan coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof DudiFormData, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      // Pastikan kouta selalu diubah menjadi Number
      [field]: field === 'kouta' ? Number(value) : value
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (!isOpen || !dudiData) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Edit DUDI</h2>
              <p className="text-sm text-gray-600">
                Ubah data {dudiData.nama} (ID: <span className="font-mono text-xs">{dudiData.id}</span>)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isLoading}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        {/* Menggunakan handleSubmit pada form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6 overflow-y-auto flex-grow"
        >
          {/* Nama Perusahaan */}
          <div>
            <label htmlFor="nama_perusahaan" className="block text-sm font-medium text-gray-700 mb-1">
              Nama Perusahaan <span className="text-red-500">*</span>
            </label>
            <input
              id="nama_perusahaan"
              type="text"
              value={formData.nama_perusahaan}
              onChange={(e) => handleChange("nama_perusahaan", e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.nama_perusahaan ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              placeholder="Masukkan nama perusahaan"
              disabled={isLoading}
            />
            {errors.nama_perusahaan && (
              <p className="mt-1 text-xs text-red-600 font-medium">
                {errors.nama_perusahaan}
              </p>
            )}
          </div>

          {/* Kategori */}
          <div>
            <label htmlFor="kategori" className="block text-sm font-medium text-gray-700 mb-1">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              id="kategori"
              value={formData.kategori}
              onChange={(e) => handleChange("kategori", e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.kategori ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              disabled={isLoading}
            >
              <option value="">Pilih Kategori</option>
              {kategoriList.map((kategori) => (
                <option key={kategori.id} value={kategori.nama}>
                  {kategori.nama}
                </option>
              ))}
            </select>
            {errors.kategori && (
              <p className="mt-1 text-xs text-red-600 font-medium">{errors.kategori}</p>
            )}
          </div>

          {/* Guru Pembimbing */}
          <div>
            <label htmlFor="guru_pembimbing" className="block text-sm font-medium text-gray-700 mb-1">
              Guru Pembimbing <span className="text-red-500">*</span>
            </label>
            <select
              id="guru_pembimbing"
              value={formData.guru_pembimbing}
              onChange={(e) => handleChange("guru_pembimbing", e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.guru_pembimbing ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              disabled={isLoading}
            >
              <option value="">Pilih Guru Pembimbing</option>
              {guruList.map((guru) => (
                <option key={guru.id} value={guru.id}>
                  {guru.nama} ({guru.nip || "NIP tidak ada"})
                </option>
              ))}
            </select>
            {errors.guru_pembimbing && (
              <p className="mt-1 text-xs text-red-600 font-medium">
                {errors.guru_pembimbing}
              </p>
            )}
          </div>

          {/* Tentang Perusahaan */}
          <div>
            <label htmlFor="tentang_perusahaan" className="block text-sm font-medium text-gray-700 mb-1">
              Tentang Perusahaan
            </label>
            <textarea
              id="tentang_perusahaan"
              value={formData.tentang_perusahaan}
              onChange={(e) =>
                handleChange("tentang_perusahaan", e.target.value)
              }
              rows={4}
              className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.tentang_perusahaan ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              placeholder="Deskripsi lengkap tentang perusahaan..."
              disabled={isLoading}
            />
            {errors.tentang_perusahaan && (
              <p className="mt-1 text-xs text-red-600 font-medium">
                {errors.tentang_perusahaan}
              </p>
            )}
          </div>

          {/* Alamat */}
          <div>
            <label htmlFor="alamat" className="block text-sm font-medium text-gray-700 mb-1">
              Alamat
            </label>
            <textarea
              id="alamat"
              value={formData.alamat}
              onChange={(e) => handleChange("alamat", e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Masukkan alamat lengkap"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Telepon */}
            <div>
              <label htmlFor="telepon" className="block text-sm font-medium text-gray-700 mb-1">
                Telepon <span className="text-red-500">*</span>
              </label>
              <input
                id="telepon"
                type="tel"
                value={formData.telepon}
                onChange={(e) => handleChange("telepon", e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.telepon ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
                placeholder="Contoh: 081234567890"
                disabled={isLoading}
              />
              {errors.telepon && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.telepon}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.email ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
                placeholder="contoh@perusahaan.com"
                disabled={isLoading}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Penanggung Jawab */}
            <div>
              <label htmlFor="penanggung_jawab" className="block text-sm font-medium text-gray-700 mb-1">
                Penanggung Jawab
              </label>
              <input
                id="penanggung_jawab"
                type="text"
                value={formData.penanggung_jawab}
                onChange={(e) =>
                  handleChange("penanggung_jawab", e.target.value)
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nama penanggung jawab"
                disabled={isLoading}
              />
            </div>

            {/* Kuota */}
            <div>
              <label htmlFor="kouta" className="block text-sm font-medium text-gray-700 mb-1">
                Kuota
              </label>
              <input
                id="kouta"
                type="number"
                min="0"
                // Menggunakan string(value) agar input field menerima nilai string
                value={formData.kouta} 
                onChange={(e) => handleChange("kouta", e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.kouta ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
                placeholder="Jumlah kuota (contoh: 10)"
                disabled={isLoading}
              />
              {errors.kouta && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.kouta}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <div className="flex space-x-6">
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="aktif"
                  checked={formData.status === "aktif"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm text-gray-700 font-medium">Aktif</span>
              </label>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="nonaktif"
                  checked={formData.status === "nonaktif"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm text-gray-700 font-medium">Tidak Aktif</span>
              </label>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="pending"
                  checked={formData.status === "pending"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-4 h-4 text-yellow-600 border-gray-300 focus:ring-yellow-500"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm text-gray-700 font-medium">Pending</span>
              </label>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-4 border-t border-gray-100 bg-gray-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2"
            disabled={isLoading}
          >
            Batal
          </button>
          {/* Button type submit akan memicu form onSubmit={handleSubmit} */}
          <button
            type="submit"
            form="edit-dudi-form" // Menggunakan ID form jika dibutuhkan
            onClick={handleSubmit}
            disabled={isLoading}
            className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Update DUDI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
