// components/magang/TambahMagangModal.tsx
"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";

interface TambahMagangModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TambahMagangModal({
  isOpen,
  onClose,
  onSuccess,
}: TambahMagangModalProps) {
  const [loading, setLoading] = useState(false);
  const [siswaList, setSiswaList] = useState<any[]>([]);
  const [dudiList, setDudiList] = useState<any[]>([]);
  const [guru, setGuru] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    siswa_id: "",
    guru_id: "",
    dudi_id: "",
    tanggal_mulai: "",
    tanggal_selesai: "",
    status: "pending",
  });

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const fetchData = async () => {
    try {
      // Fetch siswa
      const siswaRes = await fetch("/api/guru/siswa");
      if (siswaRes.ok) {
        const siswaData = await siswaRes.json();
        setSiswaList(siswaData.data || []);
      }

      // Fetch guru
      // Fetch guru
      const guruRes = await fetch("/api/guru/list");
      if (guruRes.ok) {
        const guruData = await guruRes.json();
        setGuru(guruData.data || null); // data langsung object guru
      }

      // Fetch dudi
      const dudiRes = await fetch("/api/guru/dudi-list");
      if (dudiRes.ok) {
        const dudiData = await dudiRes.json();
        setDudiList(dudiData.data || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/guru/magang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        toast.success("Data magang berhasil ditambahkan");
        onSuccess();
        onClose();
        setFormData({
          siswa_id: "",
          guru_id: "",
          dudi_id: "",
          tanggal_mulai: "",
          tanggal_selesai: "",
          status: "pending",
        });
      } else {
        toast.error(result.error || "Gagal menambahkan data magang");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Terjadi kesalahan saat menambahkan data");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30">
      <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Tambah Data Siswa Magang
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Masukkan informasi data magang siswa baru
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Siswa & Pembimbing */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">
              Siswa & Pembimbing
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Siswa
                </label>
                <select
                  value={formData.siswa_id}
                  onChange={(e) =>
                    setFormData({ ...formData, siswa_id: e.target.value })
                  }
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                  required
                >
                  <option value="">Pilih Siswa</option>
                  {siswaList.map((siswa) => (
                    <option key={siswa.id} value={siswa.id}>
                      {siswa.nama} - {siswa.nis} ({siswa.kelas})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Guru Pembimbing
                </label>
                <input
                  type="text"
                  value={guru ? `${guru.nama} - NIP: ${guru.nip}` : ""}
                  disabled
                  className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-gray-700"
                />
                {/* hidden input supaya tetap mengirim guru_id */}
                <input type="hidden" name="guru_id" value={guru?.id || ""} />
              </div>
            </div>
          </div>

          {/* Tempat Magang */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Tempat Magang</h4>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dunia Usaha/Dunia Industri
              </label>
              <select
                value={formData.dudi_id}
                onChange={(e) =>
                  setFormData({ ...formData, dudi_id: e.target.value })
                }
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                required
              >
                <option value="">Pilih DUDI</option>
                {dudiList.map((dudi) => (
                  <option key={dudi.id} value={dudi.id}>
                    {dudi.nama_perusahaan} - {dudi.alamat} (Kuota:{" "}
                    {dudi._count.magang}/{dudi.kouta})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Periode & Status */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">
              Periode & Status
            </h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={formData.tanggal_mulai}
                  onChange={(e) =>
                    setFormData({ ...formData, tanggal_mulai: e.target.value })
                  }
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={formData.tanggal_selesai}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tanggal_selesai: e.target.value,
                    })
                  }
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="berlangsung">Aktif</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
