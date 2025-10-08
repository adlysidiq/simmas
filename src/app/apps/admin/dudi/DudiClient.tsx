// app/apps/admin/dudi/DudiClient.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Users,
  CheckCircle,
  CircleX,
  Map,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import TambahDudiModal from "@/components/dudi/TambahDudiModal";
import DeleteDudiModal from "@/components/dudi/DeleteDudiModal";
import EditDudiModal from "@/components/dudi/EditDudiModal";
import { toast } from "sonner";

// --- Types ---
interface DudiData {
  totalDudi: number;
  totalDudiAktif: number;
  totalDudiMati: number;
  siswaMagang: number;
  daftarDudi: Dudi[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface Dudi {
  id: string;
  nama: string;
  alamat: string;
  telepon: string;
  email: string;
  penanggungJawab: string;
  status: string;
  _count: {
    magang: number;
  };
}

interface DudiClientProps {
  initialData: DudiData;
  initialPage: number;
  initialLimit: number;
  initialSearch: string;
}

// --- Util untuk badge status ---
const getStatusStyle = (status: string) => {
  if (status === "Aktif")
    return "bg-green-100 text-green-700 border border-green-200";
  if (status === "Tidak Aktif")
    return "bg-red-100 text-red-700 border border-red-200";
  return "bg-gray-100 text-gray-700 border border-gray-200";
};

async function getDudiData(page: number, limit: number, search: string) {
  const res = await fetch(
    `/api/auth/dudi?page=${page}&limit=${limit}&search=${encodeURIComponent(
      search
    )}`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    throw new Error("Gagal mengambil data DUDI");
  }
  return res.json();
}

export default function DudiClient({
  initialData,
  initialPage,
  initialLimit,
  initialSearch,
}: DudiClientProps) {
  const router = useRouter();

  // State untuk data
  const [data, setData] = useState<DudiData>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State untuk modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDudi, setSelectedDudi] = useState<Dudi | null>(null);
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [search, setSearch] = useState(initialSearch);
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const result = await getDudiData(page, limit, search);
        setData(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [page, limit, search]);

  const handleSuccess = (action: "create" | "update" | "delete") => {
    // Refresh data setelah berhasil tambah/edit/hapus DUDI
    const fetchUpdatedData = async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search: search,
      });

      const res = await fetch(`/api/auth/dudi?${params}`, {
        cache: "no-store",
      });

      if (res.ok) {
        const newData = await res.json();
        setData(newData);

        // Tampilkan toast berdasarkan action
        if (action === "create") {
          toast.success("DUDI berhasil ditambahkan");
        } else if (action === "update") {
          toast.success("DUDI berhasil diperbarui");
        } else if (action === "delete") {
          toast.success("DUDI berhasil dihapus");
        }
      } else {
        toast.error("Gagal memperbarui data DUDI");
      }
    };

    fetchUpdatedData();
    setIsModalOpen(false);
    setEditModalOpen(false);
    setDeleteModalOpen(false);
  };

  // Fungsi untuk handle edit
  const handleEdit = (dudi: Dudi) => {
    setSelectedDudi(dudi);
    setEditModalOpen(true);
  };

  const handleDelete = (dudi: Dudi) => {
    setSelectedDudi(dudi);
    setDeleteModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen DUDI</h1>
          <p className="text-gray-600">Kelola data Dunia Usaha dan Industri</p>
        </div>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total DUDI</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {data.totalDudi}
                </p>
                <p className="text-xs text-gray-500 mt-1">Perusahaan mitra</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-full">
                <Building2 className="text-blue-600" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">DUDI Aktif</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {data.totalDudiAktif}
                </p>
                <p className="text-xs text-gray-500 mt-1">Perusahaan aktif</p>
              </div>
              <div className="p-3 bg-green-50 rounded-full">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  DUDI Tidak Aktif
                </p>
                <p className="text-3xl font-bold text-red-600 mt-1">
                  {data.totalDudiMati}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Perusahaan tidak aktif
                </p>
              </div>
              <div className="p-3 bg-red-50 rounded-full">
                <CircleX className="text-red-600" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Siswa Magang
                </p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {data.siswaMagang}
                </p>
                <p className="text-xs text-gray-500 mt-1">Siswa magang aktif</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-full">
                <Users className="text-purple-600" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daftar DUDI */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4 shadow-lg">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Daftar DUDI</h2>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-cyan-500 hover:bg-cyan-600 text-white"
          >
            <Building2 size={16} className="mr-2" />
            Tambah Dudi
          </Button>
        </div>

        {/* Filter dan Search Bar */}
        <div className="flex justify-between items-center space-x-4">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPage(1); // reset halaman ke 1
                setSearch(searchInput); // baru trigger fetch
              }
            }}
            placeholder="Cari perusahaan, alamat, penanggung jawab..."
            className="p-2 border border-gray-300 rounded-lg w-1/3 focus:ring-blue-500 focus:border-blue-500"
          />
          <div className="flex items-center space-x-2 text-gray-600">
            <span>Tampilkan:</span>
            <select
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={limit}
              onChange={(e) => {
                setPage(1);
                setLimit(Number(e.target.value));
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
            <span>per halaman</span>
          </div>
        </div>

        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 text-left font-semibold text-gray-700">
                  Perusahaan
                </th>
                <th className="py-3 px-4 text-left font-semibold text-gray-700">
                  Kontak
                </th>
                <th className="py-3 px-4 text-left font-semibold text-gray-700">
                  Penanggung Jawab
                </th>
                <th className="py-3 px-4 text-left font-semibold text-gray-700">
                  Status
                </th>
                <th className="py-3 px-4 text-center font-semibold text-gray-700">
                  Siswa Magang
                </th>
                <th className="py-3 px-4 text-center font-semibold text-gray-700">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.daftarDudi.length > 0 ? (
                data.daftarDudi.map((dudi) => (
                  <tr
                    key={dudi.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-2 px-2">
                      <div className="flex items-center p-2 bg-white w-fit">
                        <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-tr from-cyan-400 to-sky-500 text-white">
                          <Building2 size={20} className="text-white-500" />
                        </div>
                        <div className="flex flex-col p-2">
                          <div className="flex items-center gap-2">
                            {dudi.nama}
                          </div>
                          <div className="flex items-center gap-2">
                            <Map className="w-4 h-4 text-gray-500" />
                            {dudi.alamat}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        {dudi.email}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Phone className="w-4 h-4 text-gray-500" />
                        {dudi.telepon}
                      </div>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2 mt-1">
                        <User className="w-4 h-4 text-gray-500" />
                        {dudi.penanggungJawab}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(
                          dudi.status
                        )}`}
                      >
                        {dudi.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                        {dudi._count.magang}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => handleEdit(dudi)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(dudi)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Hapus"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center">
                    <div className="text-gray-500">
                      <Building2 className="mx-auto h-12 w-12 mb-2 opacity-50" />
                      <p>Tidak ada data DUDI</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center text-sm text-gray-600 pt-4 border-t border-gray-200">
          <p>
            Menampilkan{" "}
            {data.daftarDudi.length > 0 ? (data.page - 1) * data.limit + 1 : 0}{" "}
            sampai {Math.min(data.page * data.limit, data.total)} dari{" "}
            {data.total} entri
          </p>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page === 1}
              onClick={() => setPage(data.page - 1)}
            >
              &lt;
            </Button>
            {Array.from({ length: data.totalPages }, (_, i) => (
              <Button
                key={i}
                size="sm"
                variant={data.page === i + 1 ? "default" : "outline"}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={data.page === data.totalPages}
              onClick={() => setPage(data.page + 1)}
            >
              &gt;
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <TambahDudiModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => handleSuccess("create")}
      />

      <EditDudiModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSuccess={() => handleSuccess("update")}
        dudiData={selectedDudi}
      />

      <DeleteDudiModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onSuccess={() => handleSuccess("delete")}
        dudiData={selectedDudi}
      />
    </div>
  );
}
