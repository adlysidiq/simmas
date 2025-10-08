import React, { useState } from "react";
import {
  X,
  Calendar,
  User,
  Building2,
  FileText,
  Download,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

// 🔹 1. Definisikan tipe Logbook
interface Logbook {
  id: number;
  tanggal: string;
  kegiatan: string;
  kendala?: string | null;
  status_verifikasi: "pending" | "disetujui" | "ditolak";
  catatan_guru?: string | null;
  created_at: string;
  updated_at: string;
  file?: string | null;
  magang: {
    siswa: {
      nama: string;
      nis: string;
      kelas?: string;
      jurusan?: string;
    };
    dudi: {
      nama_perusahaan: string;
      alamat?: string;
      penanggung_jawab?: string;
    };
  };
}

// 🔹 2. Definisikan tipe Props
interface ModalLihatJurnalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  logbook: Logbook | null;
}

// 🔹 3. Gunakan tipe Props di parameter
export default function ModalLihatJurnal({
  isOpen,
  onClose,
  onSuccess,
  logbook,
}: ModalLihatJurnalProps) {
  const [catatan, setCatatan] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  if (!isOpen || !logbook) return null;

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleDownload = (): void => {
    if (!logbook.file) return;

    try {
      if (logbook.file.startsWith("/uploads/")) {
        const link = document.createElement("a");
        link.href = logbook.file;
        link.download = logbook.file.split("/").pop() || "download";
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (logbook.file.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = logbook.file;
        const mimeType = logbook.file.split(";")[0].split(":")[1];
        const extension = mimeType.split("/")[1];
        const filename = `logbook_${logbook.magang.siswa.nama}_${formatDate(
          logbook.tanggal
        ).replace(/\s/g, "_")}.${extension}`;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        window.open(logbook.file, "_blank");
      }
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Gagal mengunduh file");
    }
  };

  const getFileInfo = (): {
    type: string;
    size: string;
    icon: string;
    name: string;
  } | null => {
    if (!logbook.file) return null;

    if (logbook.file.startsWith("/uploads/")) {
      const filename = logbook.file.split("/").pop() || "";
      const extension = filename.split(".").pop()?.toUpperCase() || "FILE";

      return {
        type: extension,
        size: "Local File",
        icon: extension === "PDF" ? "📄" : "🖼️",
        name: filename,
      };
    } else if (logbook.file.startsWith("data:")) {
      const mimeType = logbook.file.split(";")[0].split(":")[1];
      const extension = mimeType.split("/")[1].toUpperCase();
      const base64Length = logbook.file.split(",")[1]?.length || 0;
      const sizeInBytes = (base64Length * 3) / 4;
      const sizeInKB = sizeInBytes / 1024;

      return {
        type: extension,
        size:
          sizeInKB > 1024
            ? `${(sizeInKB / 1024).toFixed(2)} MB`
            : `${sizeInKB.toFixed(2)} KB`,
        icon: extension === "PDF" ? "📄" : "🖼️",
        name: `documento.${extension.toLowerCase()}`,
      };
    } else {
      const urlParts = logbook.file.split("/");
      const filename = urlParts[urlParts.length - 1];
      const extension = filename.split(".").pop()?.toUpperCase() || "FILE";

      return {
        type: extension,
        size: "Cloud Storage",
        icon: extension === "PDF" ? "📄" : "🖼️",
        name: filename,
      };
    }
  };

  const fileInfo = getFileInfo();

  const handleVerifikasi = async (status: "disetujui" | "ditolak"): Promise<void> => {
    if (status === "ditolak" && !catatan.trim()) {
      setError("Catatan wajib diisi saat menolak jurnal");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/guru/logbook/${logbook.id}/verify`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          status_verifikasi: status,
          catatan_guru: catatan || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Gagal melakukan verifikasi");
        return;
      }

      toast.success(result.message);
      onSuccess();
      onClose();
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-100 rounded-lg">
              <FileText className="w-6 h-6 text-cyan-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Detail Jurnal Harian</h2>
              <p className="text-sm text-gray-600">{formatDate(logbook.tanggal)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Informasi Siswa */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="flex items-center gap-2 font-semibold text-blue-900 mb-3">
              <User className="w-5 h-5" />
              Informasi Siswa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center text-white font-semibold text-lg">
                    {logbook.magang.siswa.nama.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{logbook.magang.siswa.nama}</p>
                    <p className="text-sm text-gray-600">NIS: {logbook.magang.siswa.nis}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">Kelas: {logbook.magang.siswa.kelas}</p>
                  <p className="text-sm text-gray-600">Jurusan: {logbook.magang.siswa.jurusan}</p>
                </div>
              </div>
              <div>
                <div className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Tempat Magang</p>
                    <p className="text-sm text-gray-700">{logbook.magang.dudi.nama_perusahaan}</p>
                    <p className="text-sm text-gray-600">{logbook.magang.dudi.alamat}</p>
                    {logbook.magang.dudi.penanggung_jawab && (
                      <p className="text-sm text-gray-600">PIC: {logbook.magang.dudi.penanggung_jawab}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kendala yang Dihadapi */}
          {logbook.kendala && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-yellow-900 mb-2">Kendala yang Dihadapi</h3>
                  <p className="text-yellow-800 whitespace-pre-wrap leading-relaxed">{logbook.kendala}</p>
                </div>
              </div>
            </div>
          )}

          {/* Dokumentasi */}
          {logbook.file && fileInfo && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Dokumentasi
              </h3>
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">
                      {fileInfo.icon}
                    </div>
                    <div>
                      <p className="font-medium text-green-900">
                        {fileInfo.name}
                      </p>
                      <p className="text-sm text-green-700">
                        {fileInfo.type} • {fileInfo.size}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Unduh
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Kegiatan Hari Ini */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Kegiatan Hari Ini
            </h3>
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{logbook.kegiatan}</p>
            </div>
          </div>

          {/* Catatan Guru Section */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              Catatan Guru
            </h3>

            {logbook.status_verifikasi !== 'pending' ? (
              // Tampilkan catatan yang sudah ada jika sudah diverifikasi
              <div className={`p-4 rounded-lg border ${
                logbook.status_verifikasi === 'disetujui' 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <p className={`font-medium mb-2 ${
                  logbook.status_verifikasi === 'disetujui' ? 'text-green-900' : 'text-red-900'
                }`}>
                  Status: {logbook.status_verifikasi === 'disetujui' ? 'Disetujui' : 'Ditolak'}
                </p>
                <p className={
                  logbook.status_verifikasi === 'disetujui' ? 'text-green-800' : 'text-red-800'
                }>
                  {logbook.catatan_guru || 'Tidak ada catatan'}
                </p>
                <div className="mt-3 pt-3 border-t text-xs text-gray-600">
                  <p>Diperbarui: {formatDate(logbook.updated_at)}</p>
                </div>
              </div>
            ) : (
              // Form untuk verifikasi jika masih pending
              <>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  Belum ada catatan dari guru. Berikan feedback untuk siswa dengan menyetujui atau menolak jurnal ini.
                </div>
                <textarea
                  value={catatan}
                  onChange={(e) => {
                    setCatatan(e.target.value);
                    setError('');
                  }}
                  rows={4}
                  placeholder="Tuliskan catatan atau feedback untuk siswa (opsional untuk menyetujui, wajib untuk menolak)..."
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500 ${
                    error ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {error && (
                  <p className="text-red-500 text-sm mt-1">{error}</p>
                )}
              </>
            )}
          </div>

          {/* Buttons - hanya tampil jika status pending */}
          {logbook.status_verifikasi === 'pending' && (
            <div className="flex gap-3 pt-4 border-t">
              <button
                onClick={() => handleVerifikasi('disetujui')}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {loading ? 'Memproses...' : 'Setujui'}
              </button>
              <button
                onClick={() => handleVerifikasi('ditolak')}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                {loading ? 'Memproses...' : 'Tolak'}
              </button>
            </div>
          )}

          {/* Timestamp */}
          <div className="text-xs text-gray-500 border-t pt-4">
            <p>Dibuat: {formatDate(logbook.created_at)}</p>
            <p>Diperbarui: {formatDate(logbook.updated_at)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}