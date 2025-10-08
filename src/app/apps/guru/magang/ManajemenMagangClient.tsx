// app/apps/guru/magang/ManajemenMagangClient.tsx
"use client"

import React, { useState, useEffect } from 'react'
import { Users, Eye, CheckCircle, Calendar, Building2, Edit2, Trash2, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter, useSearchParams } from 'next/navigation'
import TambahMagangModal from '@/components/magang/TambahMagangModal'
import EditMagangModal from '@/components/magang/EditMagangModal'
import DeleteMagangModal from '@/components/magang/DeleteMagangModal'
import ExportMagangDropdown from '@/components/magang/ExportMagangDropdown'

interface MagangData {
  id: number
  siswa: {
    id: number
    nama: string
    nis: string
    kelas: string
    jurusan: string
  }
  guru: {
    id: number
    nama: string
    nip: string
  } | null
  dudi: {
    id: number
    nama_perusahaan: string
    alamat: string
    penanggung_jawab: string
  }
  tanggal_mulai: string
  tanggal_selesai: string
  status: string
  nilai_akhir: number | null
}

interface ManajemenMagangClientProps {
  initialData: {
    success: boolean
    data: MagangData[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
    stats: {
      totalSiswa: number
      aktif: number
      selesai: number
      pending: number
    }
  }
  initialPage: number
  initialLimit: number
  initialSearch: string
  initialStatus: string
}

export default function ManajemenMagangClient({
  initialData,
  initialPage,
  initialLimit,
  initialSearch,
  initialStatus
}: ManajemenMagangClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [data, setData] = useState(initialData)
  const [isLoading, setIsLoading] = useState(false)
  const [page, setPage] = useState(initialPage)
  const [limit, setLimit] = useState(initialLimit)
  const [search, setSearch] = useState(initialSearch)
  const [searchInput, setSearchInput] = useState(initialSearch)
  const [statusFilter, setStatusFilter] = useState(initialStatus)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedMagang, setSelectedMagang] = useState<MagangData | null>(null)

  // Update URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())

    if (page > 1) params.set('page', page.toString())
    else params.delete('page')

    if (limit !== 10) params.set('limit', limit.toString())
    else params.delete('limit')

    if (search) params.set('search', search)
    else params.delete('search')

    if (statusFilter) params.set('status', statusFilter)
    else params.delete('status')

    router.replace(`?${params.toString()}`, { scroll: false })
  }, [page, limit, search, statusFilter, router, searchParams])

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: search,
          status: statusFilter
        })

        const res = await fetch(`/api/guru/magang?${params}`)

        if (res.ok) {
          const result = await res.json()
          setData(result)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [page, limit, search, statusFilter])

  const handleSuccess = () => {
    const fetchData = async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search: search,
        status: statusFilter
      })

      const res = await fetch(`/api/guru/magang?${params}`)
      if (res.ok) {
        const result = await res.json()
        setData(result)
      }
    }

    fetchData()
    setIsModalOpen(false)
    setEditModalOpen(false)
    setDeleteModalOpen(false)
  }

  const handleEdit = (magang: MagangData) => {
    setSelectedMagang(magang)
    setEditModalOpen(true)
  }

  const handleDelete = (magang: MagangData) => {
    setSelectedMagang(magang)
    setDeleteModalOpen(true)
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'berlangsung':
        return 'bg-green-100 text-green-700'
      case 'selesai':
        return 'bg-blue-100 text-blue-700'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'dibatalkan':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'berlangsung':
        return 'Aktif'
      case 'selesai':
        return 'Selesai'
      case 'pending':
        return 'Pending'
      case 'dibatalkan':
        return 'Dibatalkan'
      default:
        return status
    }
  }

  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return `${diffDays} hari`
  }

  const stats = [
    {
      title: 'Total Siswa',
      value: data.stats.totalSiswa.toString(),
      subtitle: 'Siswa magang terdaftar',
      icon: Users,
      color: 'text-gray-600'
    },
    {
      title: 'Aktif',
      value: data.stats.aktif.toString(),
      subtitle: 'Sedang magang',
      icon: Eye,
      color: 'text-cyan-600'
    },
    {
      title: 'Selesai',
      value: data.stats.selesai.toString(),
      subtitle: 'Magang selesai',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      title: 'Pending',
      value: data.stats.pending.toString(),
      subtitle: 'Menunggu penempatan',
      icon: Calendar,
      color: 'text-orange-600'
    }
  ]

  if (isLoading && !data.data.length) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex justify-center items-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Siswa Magang</h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <stat.icon size={16} className={stat.color} />
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Table Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users size={20} className="text-cyan-600" />
                <h2 className="text-lg font-semibold text-gray-900">Daftar Siswa Magang</h2>
              </div>
              <div className="flex items-center gap-3">
                <ExportMagangDropdown 
                  searchParams={{
                    search: search,
                    status: statusFilter
                  }}
                />
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
                >
                  <Plus size={16} />
                  Tambah
                </button>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setPage(1)
                      setSearch(searchInput)
                    }
                  }}
                  placeholder="Cari siswa, guru, atau DUDI..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setPage(1)
                  setStatusFilter(e.target.value)
                }}
                className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="berlangsung">Aktif</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>Tampilkan:</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    setPage(1)
                    setLimit(Number(e.target.value))
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span>per halaman</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Siswa</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Guru Pembimbing</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">DUDI</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Periode</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Nilai</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.data.map((magang) => (
                  <tr key={magang.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{magang.siswa.nama}</div>
                        <div className="text-sm text-gray-500">NIS: {magang.siswa.nis}</div>
                        <div className="text-sm text-gray-500">{magang.siswa.kelas}</div>
                        <div className="text-sm text-gray-500">{magang.siswa.jurusan}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {magang.guru ? (
                        <div>
                          <div className="font-medium text-gray-900">{magang.guru.nama}</div>
                          <div className="text-sm text-gray-500">NIP: {magang.guru.nip}</div>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Belum ditentukan</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <Building2 size={16} className="text-gray-400 mt-1 flex-shrink-0" />
                        <div>
                          <div className="font-medium text-gray-900">{magang.dudi.nama_perusahaan}</div>
                          <div className="text-sm text-gray-500">{magang.dudi.alamat}</div>
                          <div className="text-sm text-gray-500">{magang.dudi.penanggung_jawab}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm text-gray-900">
                          {new Date(magang.tanggal_mulai).toLocaleDateString('id-ID')} s.d {new Date(magang.tanggal_selesai).toLocaleDateString('id-ID')}
                        </div>
                        <div className="text-sm text-gray-500">{calculateDuration(magang.tanggal_mulai, magang.tanggal_selesai)}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(magang.status)}`}>
                        {getStatusLabel(magang.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {magang.nilai_akhir ? (
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                          {magang.nilai_akhir}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(magang)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(magang)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.data.length === 0 && (
            <div className="py-12 text-center">
              <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">Tidak ada data siswa magang</p>
            </div>
          )}

          {/* Pagination */}
          {data.data.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Menampilkan {(data.pagination.page - 1) * data.pagination.limit + 1} sampai{' '}
                {Math.min(data.pagination.page * data.pagination.limit, data.pagination.total)} dari{' '}
                {data.pagination.total} entri
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === 1}
                  onClick={() => setPage(data.pagination.page - 1)}
                >
                  &lt;
                </Button>
                {Array.from({ length: data.pagination.totalPages }, (_, i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={data.pagination.page === i + 1 ? "default" : "outline"}
                    onClick={() => setPage(i + 1)}
                    className={data.pagination.page === i + 1 ? "bg-cyan-500 hover:bg-cyan-600 text-white" : ""}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === data.pagination.totalPages}
                  onClick={() => setPage(data.pagination.page + 1)}
                >
                  &gt;
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === data.pagination.totalPages}
                  onClick={() => setPage(data.pagination.totalPages)}
                >
                  &raquo;
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <TambahMagangModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />

      <EditMagangModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSuccess={handleSuccess}
        magangData={selectedMagang}
      />

      <DeleteMagangModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onSuccess={handleSuccess}
        magangData={selectedMagang}
      />
    </div>
  )
}