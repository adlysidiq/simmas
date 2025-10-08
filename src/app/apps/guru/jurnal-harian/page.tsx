"use client"
import React, { useState, useEffect } from 'react';
import { 
  FileText, Filter, Eye, CheckCircle, Clock, XCircle, BookOpen
} from 'lucide-react';
import ModalLihatJurnal from '@/components/guru/ModalLihatJurnal';

export default function ManajemenJurnalHarian() {
  const [logbooks, setLogbooks] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    belum_diverifikasi: 0,
    disetujui: 0,
    ditolak: 0
  });
  const [siswaList, setSiswaList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter & Pagination State
  const [filters, setFilters] = useState({
    status: '',
    bulan: '',
    tahun: new Date().getFullYear().toString(),
    tanggal: '',
    siswa_id: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedLogbook, setSelectedLogbook] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchLogbooks();
  }, [filters, page, limit]);

  const fetchLogbooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(filters.status && { status: filters.status }),
        ...(filters.bulan && { bulan: filters.bulan }),
        ...(filters.tahun && { tahun: filters.tahun }),
        ...(filters.tanggal && { tanggal: filters.tanggal }),
        ...(filters.siswa_id && { siswa_id: filters.siswa_id })
      });

      const response = await fetch(`/api/guru/logbook?${params}`, {
        credentials: 'include'
      });

      if (!response.ok) throw new Error('Gagal mengambil data');

      const result = await response.json();
      setLogbooks(result.data);
      setStatistics(result.statistics);
      setSiswaList(result.siswaList);
      setTotalPages(result.pagination.totalPages);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openDetailModal = async (logbook) => {
    setSelectedLogbook(logbook);
    setShowDetailModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      'pending': { 
        bg: 'bg-yellow-100', 
        text: 'text-yellow-700', 
        label: 'Belum Diverifikasi',
        icon: Clock
      },
      'disetujui': { 
        bg: 'bg-green-100', 
        text: 'text-green-700', 
        label: 'Disetujui',
        icon: CheckCircle
      },
      'ditolak': { 
        bg: 'bg-red-100', 
        text: 'text-red-700', 
        label: 'Ditolak',
        icon: XCircle
      }
    };
    
    const statusData = config[status] || config['pending'];
    const Icon = statusData.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusData.bg} ${statusData.text}`}>
        <Icon className="w-4 h-4" />
        {statusData.label}
      </span>
    );
  };

  const resetFilters = () => {
    setFilters({
      status: '',
      bulan: '',
      tahun: new Date().getFullYear().toString(),
      tanggal: '',
      siswa_id: ''
    });
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Manajemen Jurnal Harian Magang</h1>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-cyan-500">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-100 rounded-lg">
                <BookOpen className="w-5 h-5 text-cyan-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Logbook</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.total}</p>
                <p className="text-xs text-gray-500">Laporan harian terdaftar</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Belum Diverifikasi</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.belum_diverifikasi}</p>
                <p className="text-xs text-gray-500">Menunggu verifikasi</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Disetujui</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.disetujui}</p>
                <p className="text-xs text-gray-500">Sudah diverifikasi</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Ditolak</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.ditolak}</p>
                <p className="text-xs text-gray-500">Perlu diperbaiki</p>
              </div>
            </div>
          </div>
        </div>

        {/* Daftar Logbook Siswa Section */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          {/* Filters */}
          <div className="p-4 border-b">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
            >
              <Filter className="w-4 h-4" />
              <span className="font-medium">Tampilkan Filter</span>
              <span className="text-sm text-gray-500">
                {showFilters ? '▲' : '▼'}
              </span>
            </button>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">Semua Status</option>
                    <option value="pending">Belum Diverifikasi</option>
                    <option value="disetujui">Disetujui</option>
                    <option value="ditolak">Ditolak</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bulan</label>
                  <select
                    value={filters.bulan}
                    onChange={(e) => setFilters({ ...filters, bulan: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">Semua Bulan</option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(2024, i).toLocaleDateString('id-ID', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
                  <select
                    value={filters.tahun}
                    onChange={(e) => setFilters({ ...filters, tahun: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                  >
                    {[2024, 2025, 2026].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Siswa</label>
                  <select
                    value={filters.siswa_id}
                    onChange={(e) => setFilters({ ...filters, siswa_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">Semua Siswa</option>
                    {siswaList.map(siswa => (
                      <option key={siswa.id} value={siswa.id}>
                        {siswa.nama} - {siswa.kelas}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <button
                    onClick={resetFilters}
                    className="text-sm text-cyan-600 hover:text-cyan-700 font-medium"
                  >
                    Reset Filter
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          <div className="px-4 py-3 border-b flex items-center justify-between bg-gray-50">
            <div className="text-sm text-gray-600">
              Tampilkan:
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(parseInt(e.target.value));
                  setPage(1);
                }}
                className="ml-2 px-2 py-1 border border-gray-300 rounded"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <span className="ml-2">per halaman</span>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="p-8 text-center text-gray-600">Memuat data...</div>
          ) : logbooks.length === 0 ? (
            <div className="p-8 text-center text-gray-600">
              Tidak ada jurnal yang ditemukan
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Siswa & Tanggal
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Kegiatan & Kendala
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Catatan Guru
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {logbooks.map((logbook) => (
                      <tr key={logbook.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                              {logbook.magang.siswa.nama.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{logbook.magang.siswa.nama}</p>
                              <p className="text-sm text-gray-600">NIS: {logbook.magang.siswa.nis}</p>
                              <p className="text-sm text-gray-500">{formatDate(logbook.tanggal)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 max-w-md">
                          <div className="mb-2">
                            <span className="font-medium text-gray-900">Kegiatan:</span>
                            <p className="text-sm text-gray-700 line-clamp-2">{logbook.kegiatan}</p>
                          </div>
                          {logbook.kendala && (
                            <div>
                              <span className="font-medium text-gray-900">Kendala:</span>
                              <p className="text-sm text-gray-700 line-clamp-2">{logbook.kendala}</p>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {getStatusBadge(logbook.status_verifikasi)}
                        </td>
                        <td className="px-4 py-4 max-w-xs">
                          {logbook.catatan_guru ? (
                            <p className="text-sm text-gray-700 line-clamp-2">{logbook.catatan_guru}</p>
                          ) : (
                            <span className="text-gray-400 italic text-sm">Belum ada catatan</span>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => openDetailModal(logbook)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Lihat Detail"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-4 py-4 border-t flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Menampilkan {((page - 1) * limit) + 1} sampai {Math.min(page * limit, statistics.total)} dari {statistics.total} entri
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`px-3 py-2 border rounded-lg ${
                            page === pageNum 
                              ? 'bg-cyan-500 text-white border-cyan-500' 
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Detail */}
      {showDetailModal && selectedLogbook && (
        <ModalLihatJurnal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedLogbook(null);
          }}
          onSuccess={fetchLogbooks}
          logbook={selectedLogbook}
        />
      )}
    </div>
  );
}