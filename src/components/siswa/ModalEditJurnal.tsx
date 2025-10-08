// components/magang/ModalEditJurnal.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Upload, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// --- INTERFACES UNTUK TYPESCRIPT ---
interface LogbookEntry {
  id: string | number;
  tanggal: string;
  kegiatan: string | null;
  kendala: string | null;
  file: string | null;
  status_verifikasi: 'menunggu' | 'disetujui' | 'ditolak';
  catatan_guru: string | null;
}

interface FormData {
  tanggal: string;
  kegiatan: string;
  kendala: string;
  file: string | null;
}

interface Errors {
  tanggal?: string;
  kegiatan?: string;
  file?: string;
  submit?: string;
  [key: string]: string | undefined;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  logbook: LogbookEntry;
}
// --- AKHIR INTERFACES ---

export default function ModalEditJurnal({ isOpen, onClose, onSuccess, logbook }: ModalProps) { // ✅ Fix: Add ModalProps
  const [formData, setFormData] = useState<FormData>({ // ✅ Fix: Use FormData interface
    tanggal: '',
    kegiatan: '',
    kendala: '',
    file: null
  });
  const [errors, setErrors] = useState<Errors>({}); // ✅ Fix: Use Errors interface
  const [loading, setLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (logbook) {
      setFormData({
        // Pastikan format tanggal sesuai ISO (YYYY-MM-DD)
        tanggal: new Date(logbook.tanggal).toISOString().split('T')[0],
        kegiatan: logbook.kegiatan || '',
        kendala: logbook.kendala || '',
        file: logbook.file || null
      });
      if (logbook.file) {
        // Ambil nama file dari URL, meskipun ini mungkin tidak selalu akurat (tergantung layanan file)
        const urlParts = logbook.file.split('/');
        // Menggunakan URL terakhir untuk nama file, jika tidak ada, gunakan URL lengkap
        setFileName(decodeURIComponent(urlParts[urlParts.length - 1] || logbook.file));
      } else {
        setFileName('');
      }
    }
  }, [logbook]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => { // ✅ Fix: Explicit type for event 'e'
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];

    // Validasi di client
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setErrors({ ...errors, file: 'File harus berupa gambar (JPG, PNG) atau PDF' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, file: 'Ukuran file maksimal 5MB' });
      return;
    }

    try {
      setUploadingFile(true);
      setFileName(file.name);

      const uploadFormData = new FormData();
      uploadFormData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      });

      if (!response.ok) {
        const error: { error?: string } = await response.json(); // ✅ Fix: Type for error object
        throw new Error(error.error || 'Gagal mengupload file');
      }

      const result: { url: string } = await response.json(); // ✅ Fix: Type for result object
      setFormData({ ...formData, file: result.url });
      
      const newErrors = { ...errors };
      delete newErrors.file;
      setErrors(newErrors);

    } catch (error) {
      setErrors({ ...errors, file: error instanceof Error ? error.message : 'Terjadi kesalahan saat upload' });
      setFileName('');
    } finally {
      setUploadingFile(false);
    }
  };

  const removeFile = () => {
    setFormData({ ...formData, file: null });
    setFileName('');
  };

  const validateForm = () => {
    const newErrors: Errors = {}; // ✅ Fix: Use Errors interface
    if (!formData.tanggal) newErrors.tanggal = 'Tanggal harus diisi';
    if (!formData.kegiatan.trim()) {
      newErrors.kegiatan = 'Deskripsi kegiatan harus diisi';
    } else if (formData.kegiatan.trim().length < 50) {
      newErrors.kegiatan = 'Deskripsi kegiatan minimal 50 karakter';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      // ✅ Fix: Pastikan logbook memiliki ID (dijamin oleh LogbookEntry interface)
      const response = await fetch(`/api/siswa/logbook/${logbook.id}`, { 
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result: { error?: string } = await response.json(); // ✅ Fix: Type for result object
      if (!response.ok) {
        setErrors({ submit: result.error || 'Gagal memperbarui jurnal' });
        return;
      }

      toast.success('Jurnal berhasil diperbarui!');
      onSuccess();
      onClose();
    } catch (error) {
      setErrors({ submit: 'Terjadi kesalahan. Silakan coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  // Pastikan kedua properti ini ada sebelum render
  if (!isOpen || !logbook) return null;

  const charCount = formData.kegiatan.length;
  const minChars = 50;
  // ✅ Fix: Pastikan properti ada dan menggunakan nilai default yang aman
  const isDitolak = logbook.status_verifikasi === 'ditolak'; 

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Edit Jurnal Harian</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {isDitolak && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-900">
                  <p className="font-semibold mb-2">Jurnal Anda Ditolak</p>
                  <div className="bg-white border border-red-200 rounded p-3 mb-3">
                    <p className="font-medium mb-1">Catatan Guru:</p>
                    <p className="text-red-800">{logbook.catatan_guru || 'Tidak ada catatan'}</p>
                  </div>
                  <p className="font-medium">Tindakan yang diperlukan:</p>
                  <ul className="list-disc list-inside space-y-1 mt-1">
                    <li>Perbaiki jurnal sesuai catatan guru di atas</li>
                    <li>Pastikan deskripsi kegiatan minimal 50 karakter</li>
                    <li>Jelaskan kegiatan dengan detail dan spesifik</li>
                    <li>Setelah diperbaiki, jurnal akan diverifikasi ulang</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {!isDitolak && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-semibold mb-2">Panduan Penulisan Jurnal</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Minimal 50 karakter untuk deskripsi kegiatan</li>
                    <li>Deskripsikan kegiatan dengan detail dan spesifik</li>
                    <li>Sertakan kendala yang dihadapi (jika ada)</li>
                    <li>Upload dokumentasi pendukung untuk memperjelas laporan</li>
                    <li>Pastikan tanggal sesuai dengan hari kerja</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Informasi Dasar</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500 ${
                    errors.tanggal ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.tanggal && <p className="text-red-500 text-sm mt-1">{errors.tanggal}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <input
                  type="text"
                  value={`Status: ${logbook.status_verifikasi}`}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Kegiatan Harian</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deskripsi Kegiatan <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.kegiatan}
                onChange={(e) => setFormData({ ...formData, kegiatan: e.target.value })}
                rows={6}
                placeholder="Deskripsikan kegiatan yang Anda lakukan hari ini secara detail..."
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500 ${
                  errors.kegiatan ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <div className="flex justify-between items-center mt-1">
                {errors.kegiatan ? (
                  <p className="text-red-500 text-sm">{errors.kegiatan}</p>
                ) : (
                  <p className={`text-sm ${charCount < minChars ? 'text-red-500' : 'text-green-600'}`}>
                    {charCount}/{minChars} karakter {charCount >= minChars && '✓'}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Kendala (Opsional)</label>
              <textarea
                value={formData.kendala}
                onChange={(e) => setFormData({ ...formData, kendala: e.target.value })}
                rows={3}
                placeholder="Jika ada kendala atau hambatan yang dihadapi, tuliskan di sini..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Dokumentasi Pendukung</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upload File (Opsional)
              </label>
              
              {fileName ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                  <span className="text-sm text-green-900 truncate">
                    {/* Jika file adalah URL, tambahkan link untuk melihat file lama */}
                    {formData.file && !uploadingFile ? (
                        <a href={formData.file} target="_blank" rel="noopener noreferrer" className="underline hover:no-underline font-medium">
                            {fileName} (Klik untuk lihat)
                        </a>
                    ) : (
                        fileName
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="text-red-600 hover:text-red-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-cyan-500 transition-colors">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/jpeg,image/png,image/jpg,application/pdf"
                    className="hidden"
                    id="file-upload-edit"
                    disabled={uploadingFile}
                  />
                  <label htmlFor="file-upload-edit" className="cursor-pointer">
                    {uploadingFile ? (
                      <>
                        <Loader2 className="w-8 h-8 text-cyan-500 mx-auto mb-2 animate-spin" />
                        <p className="text-sm font-medium text-cyan-600">Mengupload file...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-700">Pilih file dokumentasi</p>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, JPEG, PDF (Max 5MB)</p>
                      </>
                    )}
                  </label>
                </div>
              )}

              {errors.file && <p className="text-red-500 text-sm mt-1">{errors.file}</p>}
            </div>
          </div>

          {errors.submit && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.submit}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              disabled={loading || uploadingFile}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || uploadingFile || charCount < minChars}
              className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Menyimpan...' : 'Update Jurnal'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}