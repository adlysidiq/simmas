// components/magang/ModalDetailJurnal.tsx
"use client";

import React from 'react';
import { X, Calendar, Building2, User, FileText, CheckCircle, Clock, XCircle, Download } from 'lucide-react';

// --- INTERFACES UNTUK TYPESCRIPT ---
interface Siswa {
  nis: string | number;
  nama: string;
  kelas: string;
  jurusan: string;
}

interface Dudi {
  nama_perusahaan: string;
  alamat: string;
  penanggung_jawab: string | null;
}

interface Guru {
  nama: string;
}

interface Magang {
  siswa: Siswa;
  dudi: Dudi;
  guru: Guru | null;
}

interface LogbookEntry {
  id: string | number;
  tanggal: string;
  kegiatan: string;
  kendala: string | null;
  file: string | null; // URL file
  status_verifikasi: 'disetujui' | 'pending' | 'ditolak';
  catatan_guru: string | null;
  created_at: string;
  updated_at: string;
  magang: Magang; // Data relasi yang kompleks
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  logbook: LogbookEntry; // ✅ Fix: Use LogbookEntry interface
}
// --- AKHIR INTERFACES ---

// Component Function Signature
export default function ModalDetailJurnal({ isOpen, onClose, logbook }: ModalProps) { // ✅ Fix: Add ModalProps
  
  if (!isOpen || !logbook) return null;

  // Helper Function
  const formatDate = (dateString: string) => { // ✅ Fix: Explicit type for argument
    if (!dateString) return '-';
    try {
        return new Date(dateString).toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
    } catch {
        return dateString;
    }
  };

  // Helper Function
  const getStatusConfig = (status: LogbookEntry['status_verifikasi']) => { // ✅ Fix: Explicit type for argument
    const configs = {
      'disetujui': {
        bg: 'bg-green-50',
        border: 'border-green-200',
        icon: CheckCircle,
        iconColor: 'text-green-600',
        title: 'Disetujui',
        titleColor: 'text-green-900'
      },
      'pending': {
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        icon: Clock,
        iconColor: 'text-yellow-600',
        title: 'Menunggu Verifikasi',
        titleColor: 'text-yellow-900'
      },
      'ditolak': {
        bg: 'bg-red-50',
        border: 'border-red-200',
        icon: XCircle,
        iconColor: 'text-red-600',
        title: 'Ditolak',
        titleColor: 'text-red-900'
      }
    };
    // Menggunakan status sebagai kunci, default ke 'pending' jika tidak cocok
    return configs[status] || configs['pending']; 
  };

  const statusConfig = getStatusConfig(logbook.status_verifikasi);
  const StatusIcon = statusConfig.icon;

  // Untuk nama file, kita ambil dari URL jika ada
  const fileName = logbook.file 
    ? decodeURIComponent(logbook.file.split('/').pop() || 'Dokumentasi') 
    : 'Tidak Ada File';
    
  // Tentukan apakah file adalah gambar untuk pratinjau
  const isImageFile = logbook.file && /\.(jpe?g|png)$/i.test(logbook.file);
  const isPdfFile = logbook.file && /\.pdf$/i.test(logbook.file);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Detail Jurnal Harian</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Informasi Siswa & Perusahaan */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="flex items-center gap-2 font-semibold text-blue-900 mb-3">
              <User className="w-5 h-5" />
              Informasi Siswa & Magang
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center text-white font-semibold">
                    {/* Menggunakan Optional Chaining dan Nullish Coalescing untuk keamanan */}
                    {logbook.magang?.siswa?.nama?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{logbook.magang.siswa.nama}</p>
                    <p className="text-sm text-gray-600">NIS: {logbook.magang.siswa.nis}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Kelas: {logbook.magang.siswa.kelas}</p>
                  <p className="text-sm text-gray-600">Jurusan: {logbook.magang.siswa.jurusan}</p>
                </div>
              </div>
              <div className='border-l pl-4'>
                <div className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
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

          {/* Tanggal & Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Tanggal Jurnal</span>
              </div>
              <p className={`px-3 py-2 rounded-lg bg-gray-100 text-gray-900 font-medium`}>
                {formatDate(logbook.tanggal)}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <StatusIcon className={`w-4 h-4 ${statusConfig.iconColor}`} />
                <span className="text-sm font-medium text-gray-700">Status Verifikasi</span>
              </div>
              <span className={`inline-block px-4 py-2 rounded-lg ${statusConfig.bg} ${statusConfig.titleColor} font-medium border ${statusConfig.border}`}>
                {statusConfig.title}
              </span>
            </div>
          </div>

          {/* Kegiatan Hari Ini */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Kegiatan Hari Ini</h3>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              {/* Gunakan nullish coalescing untuk properti yang mungkin null */}
              <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{logbook.kegiatan || 'Tidak ada deskripsi kegiatan.'}</p>
            </div>
          </div>

          {/* Kendala */}
          {logbook.kendala && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-gray-600" />
                <h3 className="font-semibold text-gray-900">Kendala</h3>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{logbook.kendala}</p>
              </div>
            </div>
          )}

          {/* Dokumentasi */}
          {logbook.file ? (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Dokumentasi</h3>
              <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    {isPdfFile ? (
                        <FileText className="w-5 h-5 text-red-600" />
                    ) : isImageFile ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                        <Download className="w-5 h-5 text-cyan-600" />
                    )}
                    <span className="text-sm text-cyan-900 truncate">{fileName}</span>
                  </div>
                  <a 
                    href={logbook.file} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-1 bg-cyan-600 text-white text-sm rounded-lg hover:bg-cyan-700 flex-shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    {isImageFile ? 'Lihat/Unduh' : 'Unduh'}
                  </a>
                </div>
                {isImageFile && (
                    <div className="mt-4 border-t border-cyan-200 pt-4">
                        <img 
                            src={logbook.file} 
                            alt={`Dokumentasi ${fileName}`} 
                            className="w-full h-auto max-h-60 object-contain rounded-lg border border-gray-200"
                        />
                    </div>
                )}
              </div>
            </div>
          ) : (
             <div>
                <h3 className="font-semibold text-gray-900 mb-2">Dokumentasi</h3>
                <div className="p-4 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-600">
                    Tidak ada dokumentasi pendukung diunggah.
                </div>
             </div>
          )}

          {/* Feedback Guru */}
          {(logbook.status_verifikasi === 'disetujui' || logbook.status_verifikasi === 'ditolak') && (
             <div className={`${statusConfig.bg} border ${statusConfig.border} rounded-lg p-4`}>
                <div className="flex items-start gap-2 mb-2">
                    <StatusIcon className={`w-5 h-5 ${statusConfig.iconColor} mt-0.5`} />
                    <div className="flex-1">
                        <p className="font-semibold text-lg" style={{ color: statusConfig.titleColor }}>
                           {logbook.status_verifikasi === 'disetujui' ? 'Disetujui!' : 'Ditolak'}
                        </p>
                        <p className={`font-semibold mb-1 ${statusConfig.titleColor}`}>Catatan Guru:</p>
                        <p className={statusConfig.titleColor}>
                            {/* Gunakan nullish coalescing untuk catatan guru */}
                            {logbook.catatan_guru || (logbook.status_verifikasi === 'ditolak' ? 'Tidak ada catatan spesifik, silakan periksa kembali kelengkapan jurnal.' : 'Jurnal Anda telah diverifikasi dan disetujui.')}
                        </p>
                    </div>
                </div>

                {logbook.magang.guru && (
                    <div className="mt-3 pt-3 border-t" style={{ borderColor: statusConfig.border }}>
                        <p className={`text-xs ${statusConfig.iconColor}`}>
                            Diverifikasi oleh: {logbook.magang.guru.nama} pada {formatDate(logbook.updated_at)}
                        </p>
                    </div>
                )}
             </div>
          )}

          {/* Feedback Guru - Kondisi Menunggu */}
          {logbook.status_verifikasi === 'pending' && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-yellow-900 mb-1">Status: Menunggu Verifikasi</p>
                  <p className="text-yellow-800 italic text-sm">
                    Jurnal Anda sedang menunggu verifikasi dari guru pembimbing. Mohon tunggu.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Timestamp */}
          <div className="text-xs text-gray-500 border-t pt-4">
            <p>Dibuat: {formatDate(logbook.created_at)}</p>
            <p>Terakhir Diperbarui: {formatDate(logbook.updated_at)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}