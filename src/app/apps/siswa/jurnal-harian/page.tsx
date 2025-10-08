"use client";
import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Filter,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
} from "lucide-react";
import ModalDetailJurnal from "@/components/siswa/ModalDetailJurnal";
import ModalEditJurnal from "@/components/siswa/ModalEditJurnal";
import ModalTambahJurnal from "@/components/siswa/ModalTambahJurnal";
import { toast } from "sonner";

export default function JurnalHarianMagang() {
  const [logbooks, setLogbooks] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    disetujui: 0,
    menunggu: 0,
    ditolak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [hasLogbookToday, setHasLogbookToday] = useState(false);

  // Filter & Pagination State
  const [filters, setFilters] = useState({
    status: "",
    bulan: "",
    tahun: new Date().getFullYear().toString(),
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedLogbook, setSelectedLogbook] = useState(null);

  useEffect(() => {
    fetchLogbooks();
  }, [filters, page]);

  const fetchLogbooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        ...(filters.status && { status: filters.status }),
        ...(filters.bulan && { bulan: filters.bulan }),
        ...(filters.tahun && { tahun: filters.tahun }),
      });

      const response = await fetch(`/api/siswa/logbook?${params}`, {
        credentials: "include",
      });

      if (!response.ok) {
        // Jika response tidak ok, set data kosong
        setLogbooks([]);
        setStatistics({
          total: 0,
          disetujui: 0,
          menunggu: 0,
          ditolak: 0,
        });
        setHasLogbookToday(false);
        setTotalPages(1);
        return;
      }

      const result = await response.json();
      
      // Handle jika result tidak ada atau data kosong
      if (!result) {
        setLogbooks([]);
        setStatistics({
          total: 0,
          disetujui: 0,
          menunggu: 0,
          ditolak: 0,
        });
        setHasLogbookToday(false);
        setTotalPages(1);
        return;
      }

      // Set data dengan fallback values
      setLogbooks(result.data || []);
      setStatistics({
        total: result.statistics?.total || 0,
        disetujui: result.statistics?.disetujui || 0,
        menunggu: result.statistics?.menunggu || 0,
        ditolak: result.statistics?.ditolak || 0,
      });
      setHasLogbookToday(result.hasLogbookToday || false);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      console.error("Error:", error);
      // Set default values ketika error
      setLogbooks([]);
      setStatistics({
        total: 0,
        disetujui: 0,
        menunggu: 0,
        ditolak: 0,
      });
      setHasLogbookToday(false);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/siswa/logbook/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || "Gagal menghapus jurnal");
        return;
      }

      toast.success("Jurnal berhasil dihapus");
      setShowDeleteConfirm(false);
      fetchLogbooks();
    } catch (error) {
      toast.error("Gagal menghapus jurnal");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch (error) {
      return "-";
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      pending: {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        label: "Menunggu Verifikasi",
        icon: Clock,
      },
      disetujui: {
        bg: "bg-green-100",
        text: "text-green-700",
        label: "Disetujui",
        icon: CheckCircle,
      },
      ditolak: {
        bg: "bg-red-100",
        text: "text-red-700",
        label: "Ditolak",
        icon: XCircle,
      },
    };

    const statusData = config[status] || config["pending"];
    const Icon = statusData.icon;

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusData.bg} ${statusData.text}`}
      >
        <Icon className="w-4 h-4" />
        {statusData.label}
      </span>
    );
  };

  const resetFilters = () => {
    setFilters({
      status: "",
      bulan: "",
      tahun: new Date().getFullYear().toString(),
    });
    setPage(1);
  };

  // Komponen untuk empty state
  const EmptyState = () => (
    <div className="text-center py-12">
      <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Belum Ada Jurnal
      </h3>
      <p className="text-gray-500 mb-6 max-w-md mx-auto">
        Anda belum memiliki jurnal harian. Mulai buat jurnal pertama Anda untuk 
        mendokumentasikan kegiatan magang.
      </p>
      <button
        onClick={() => setShowAddModal(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600"
      >
        <Plus className="w-5 h-5" />
        Buat Jurnal Pertama
      </button>
    </div>
  );

  // Komponen untuk no results setelah filter
  const NoResultsState = () => (
    <div className="text-center py-12">
      <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Tidak Ditemukan
      </h3>
      <p className="text-gray-500 mb-6">
        Tidak ada jurnal yang sesuai dengan filter yang dipilih.
      </p>
      <button
        onClick={resetFilters}
        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
      >
        Reset Filter
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Jurnal Harian Magang
          </h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600"
          >
            <Plus className="w-5 h-5" />
            Tambah Jurnal
          </button>
        </div>

        {/* Reminder */}
        {!hasLogbookToday && (
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-900">
                Jangan Lupa Jurnal Hari Ini!
              </p>
              <p className="text-sm text-orange-700">
                Anda belum membuat jurnal untuk hari ini. Jangan lupa untuk
                mendokumentasikan kegiatan magang Anda sekarang.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-2 text-sm font-medium text-orange-600 hover:text-orange-700"
              >
                Buat Sekarang →
              </button>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Jurnal</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics.total}
                </p>
                <p className="text-xs text-gray-500">
                  Jurnal yang telah dibuat
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Disetujui</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics.disetujui}
                </p>
                <p className="text-xs text-gray-500">Jurnal disetujui guru</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Menunggu</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics.menunggu}
                </p>
                <p className="text-xs text-gray-500">Belum diverifikasi</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Ditolak</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics.ditolak}
                </p>
                <p className="text-xs text-gray-500">Perlu diperbaiki</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <span className="font-semibold text-gray-900">
              Filter Jurnal
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Semua Status</option>
                <option value="pending">Menunggu Verifikasi</option>
                <option value="disetujui">Disetujui</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bulan
              </label>
              <select
                value={filters.bulan}
                onChange={(e) =>
                  setFilters({ ...filters, bulan: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Semua Bulan</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2024, i).toLocaleDateString("id-ID", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tahun
              </label>
              <select
                value={filters.tahun}
                onChange={(e) =>
                  setFilters({ ...filters, tahun: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              >
                {[2024, 2025, 2026].map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={resetFilters}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Reset Filter
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-600" />
              <h2 className="font-semibold text-gray-900">Riwayat Jurnal</h2>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-600">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mb-2"></div>
              <p>Memuat data jurnal...</p>
            </div>
          ) : logbooks.length === 0 ? (
            // Tampilkan EmptyState atau NoResultsState berdasarkan apakah ada filter aktif
            filters.status || filters.bulan || filters.tahun !== new Date().getFullYear().toString() ? (
              <NoResultsState />
            ) : (
              <EmptyState />
            )
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Tanggal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Kegiatan & Kendala
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Feedback Guru
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {logbooks.map((logbook) => (
                      <tr key={logbook.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(logbook.tanggal)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="mb-2">
                            <span className="font-medium text-gray-900">
                              Kegiatan:
                            </span>
                            <p className="text-gray-700 line-clamp-2">
                              {logbook.kegiatan || "-"}
                            </p>
                          </div>
                          {logbook.kendala && (
                            <div>
                              <span className="font-medium text-gray-900">
                                Kendala:
                              </span>
                              <p className="text-gray-700 line-clamp-2">
                                {logbook.kendala}
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(logbook.status_verifikasi)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {logbook.catatan_guru ? (
                            <div>
                              <p className="font-medium text-gray-900 mb-1">
                                Catatan Guru:
                              </p>
                              <p className="text-gray-700">
                                {logbook.catatan_guru}
                              </p>
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">
                              Belum ada feedback
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedLogbook(logbook);
                                setShowDetailModal(true);
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="Lihat Detail"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {(logbook.status_verifikasi === "pending" ||
                              logbook.status_verifikasi === "ditolak") && (
                              <>
                                <button
                                  onClick={() => {
                                    setSelectedLogbook(logbook);
                                    setShowEditModal(true);
                                  }}
                                  className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedLogbook(logbook);
                                    setShowDeleteConfirm(true);
                                  }}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-6 py-4 border-t flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Menampilkan {logbooks.length} dari {statistics.total} jurnal
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 border rounded-lg bg-cyan-50 text-cyan-600">
                    {page} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Modals */}
      <ModalTambahJurnal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchLogbooks}
      />
      <ModalDetailJurnal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        logbook={selectedLogbook}
      />
      <ModalEditJurnal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        logbook={selectedLogbook}
        onSuccess={fetchLogbooks}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Konfirmasi Hapus
            </h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus jurnal ini? Aksi ini tidak dapat
              dibatalkan.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(selectedLogbook.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}