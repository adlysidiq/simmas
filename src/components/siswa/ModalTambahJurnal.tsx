// components/magang/ModalTambahJurnal.tsx
"use client";

import React, { useState } from 'react';
import { X, AlertCircle, Upload, Loader2, File, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

// --- INTERFACES UNTUK TYPESCRIPT ---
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
}
// --- AKHIR INTERFACES ---


export default function ModalTambahJurnal({ isOpen, onClose, onSuccess }: ModalProps) { // ✅ Fix: Add ModalProps
  const [formData, setFormData] = useState<FormData>({ // ✅ Fix: Use FormData interface
    tanggal: new Date().toISOString().split('T')[0],
    kegiatan: '',
    kendala: '',
    file: null
  });
  const [errors, setErrors] = useState<Errors>({}); // ✅ Fix: Use Errors interface
  const [loading, setLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileName, setFileName] = useState('');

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

      // Upload ke Cloudinary
      const uploadFormData = new FormData();
      uploadFormData.append('file', file); // ✅ 'file' is correct here as it's a FormData key

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      });

      if (!response.ok) {
        const error: { error?: string } = await response.json(); // ✅ Fix: Type for error object
        throw new Error(error.error || 'Gagal mengupload file');
      }

      const result: { url: string } = await response.json(); // ✅ Fix: Type for result object

      // Simpan URL dari Cloudinary
      setFormData({ ...formData, file: result.url }); // ✅ 'file' is a property of formData
      
      const newErrors = { ...errors };
      delete newErrors.file;
      setErrors(newErrors);

    } catch (error) {
        // ✅ Fix: Check if error is an instance of Error before accessing message
      setErrors({ ...errors, file: error instanceof Error ? error.message : 'Terjadi kesalahan saat upload' });
      setFileName('');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleRemoveFile = () => {
    setFileName('');
    setFormData({ ...formData, file: null });
    
    // Reset input file
    const fileInput = document.getElementById('file-upload') as HTMLInputElement | null; // ✅ Fix: Explicit DOM element type
    if (fileInput) {
      fileInput.value = ''; // ✅ Fix: Access value property correctly
    }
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
      const response = await fetch('/api/siswa/logbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result: { error?: string } = await response.json(); // ✅ Fix: Type for result
      if (!response.ok) {
        setErrors({ submit: result.error || 'Gagal menambahkan jurnal' }); // ✅ 'submit' is used here
        return;
      }

      toast.success('Jurnal berhasil ditambahkan!');
      onSuccess();
      onClose();
      // Reset form data after successful submission
      setFormData({
        tanggal: new Date().toISOString().split('T')[0],
        kegiatan: '', // ✅ 'kegiatan' is a property of FormData
        kendala: '',
        file: null // ✅ 'file' is a property of FormData
      });
      setFileName('');
      setErrors({});
    } catch (error) {
      setErrors({ submit: 'Terjadi kesalahan. Silakan coba lagi.' }); // ✅ 'submit' is used here
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const charCount = formData.kegiatan.length;
  const minChars = 50;

  // Fungsi untuk mendapatkan icon berdasarkan tipe file
  const getFileIcon = (filename: string) => { // ✅ Fix: Explicit type for filename
    if (!filename) return <File className="w-5 h-5" />;
    
    const ext = filename.split('.').pop()?.toLowerCase() || ''; // Handle case where pop() returns undefined
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
      return <File className="w-5 h-5 text-blue-500" />;
    } else if (ext === 'pdf') {
      return <File className="w-5 h-5 text-red-500" />;
    } else {
      return <File className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Tambah Jurnal Harian</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"> {/* ✅ Fix: onClose type matches ModalProps */}
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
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

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Informasi Dasar</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.tanggal} // ✅ 'tanggal' is a property of FormData
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500 ${
                    errors.tanggal ? 'border-red-500' : 'border-gray-300' // ✅ 'tanggal' is a property of Errors
                  }`}
                />
                {errors.tanggal && <p className="text-red-500 text-sm mt-1">{errors.tanggal}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <input
                  type="text"
                  value="Menunggu Verifikasi"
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
                value={formData.kegiatan} // ✅ 'kegiatan' is a property of FormData
                onChange={(e) => setFormData({ ...formData, kegiatan: e.target.value })}
                rows={6}
                placeholder="Deskripsikan kegiatan yang Anda lakukan hari ini secara detail..."
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500 ${
                  errors.kegiatan ? 'border-red-500' : 'border-gray-300' // ✅ 'kegiatan' is a property of Errors
                }`}
              />
              <div className="flex justify-between items-center mt-1">
                {errors.kegiatan ? (
                  <p className="text-red-500 text-sm">{errors.kegiatan}</p>
                ) : (
                  <p className={`text-sm ${charCount < minChars ? 'text-red-500' : 'text-gray-500'}`}>
                    {charCount}/{minChars} minimum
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
                // Tampilan ketika file sudah dipilih
                <div className="border-2 border-solid border-cyan-200 bg-cyan-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getFileIcon(fileName)}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{fileName}</p>
                        <p className="text-xs text-gray-500">
                          {uploadingFile ? 'Mengupload...' : 'File terpilih'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      disabled={uploadingFile}
                      className="p-1 hover:bg-red-100 rounded text-red-500 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                // Tampilan default (drag & drop) ketika belum ada file
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-cyan-500 transition-colors">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/jpeg,image/png,image/jpg,application/pdf"
                    className="hidden"
                    id="file-upload"
                    disabled={uploadingFile}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    {uploadingFile ? (
                      <>
                        <Loader2 className="w-8 h-8 text-cyan-500 mx-auto mb-2 animate-spin" />
                        <p className="text-sm font-medium text-cyan-600">Mengupload file...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-700">
                          Pilih file dokumentasi
                        </p>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, JPEG, PDF (Max 5MB)</p>
                      </>
                    )}
                  </label>
                </div>
              )}
              
              {errors.file && <p className="text-red-500 text-sm mt-1">{errors.file}</p>}
              <p className="text-xs text-gray-500 mt-2">
                Jenis file yang dapat diupload: Screenshot hasil kerja, dokumentasi code, foto kegiatan
              </p>
            </div>
          </div>

          {/* Alert untuk panduan (bisa dihapus atau diganti jika semua form terisi) */}
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div className="text-sm text-red-900">
                <p className="font-semibold mb-1">Lengkapi form terlebih dahulu:</p>
                <ul className="list-disc list-inside">
                  <li>Pilih tanggal yang valid</li>
                  <li>Deskripsi kegiatan minimal 50 karakter</li>
                </ul>
              </div>
            </div>
          </div>

          {errors.submit && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.submit} {/* ✅ 'submit' is a property of Errors */}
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
              {loading ? 'Menyimpan...' : 'Simpan Jurnal'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}