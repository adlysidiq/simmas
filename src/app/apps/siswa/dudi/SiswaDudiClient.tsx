"use client"

import React, { useState, useEffect } from "react"
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  AlertCircle, 
  XCircle,
  CheckCircle,
  Clock,
  Ban,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

// Types
export interface Dudi {
  id: string
  nama: string
  alamat: string
  telepon: string
  email: string
  penanggungJawab: string
  status: string
  user_id: number
  tentang_perusahaan: string
  kategori: string
  koutaMagang: number
  _count: {
    magang: number
  }
}

export interface DudiData {
  total: number
  page: number
  limit: number
  totalPages: number
  totalDudi: number
  totalDudiAktif: number
  totalDudiMati: number
  siswaMagang: number
  daftarDudi: Dudi[]
  data_per_dudi: Array<{ dudi: string; jumlah_siswa: number }>
  rata_rata_siswa: number
}

interface MagangStatus {
  dudiId: string
  status: string
  dudiNama: string
  magangId: number
  tanggalMulai: Date
  tanggalSelesai: Date
}

interface SiswaDudiClientProps {
  initialData: DudiData
  initialPage: number
  initialLimit: number
  initialSearch: string
}

export default function SiswaDudiClient({ 
  initialData, 
  initialPage, 
  initialLimit, 
  initialSearch 
}: SiswaDudiClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [selectedDudi, setSelectedDudi] = useState<Dudi | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [loadingDaftar, setLoadingDaftar] = useState<string | null>(null)
  const [data, setData] = useState<DudiData>(initialData)
  const [isLoading, setIsLoading] = useState(false)
  const [magangStatuses, setMagangStatuses] = useState<MagangStatus[]>([])
  const [apiError, setApiError] = useState<string | null>(null)
  const [isLoadingStatus, setIsLoadingStatus] = useState(true)
  
  const [page, setPage] = useState(initialPage)
  const [limit, setLimit] = useState(initialLimit)
  const [search, setSearch] = useState(initialSearch)
  const [searchInput, setSearchInput] = useState(initialSearch)

  // Fetch status magang siswa dari API
  const fetchMagangStatus = async () => {
    setIsLoadingStatus(true)
    setApiError(null)
    
    try {
      const response = await fetch('/api/siswa/magang/status', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ API Error:', errorData)
        setApiError(errorData.error || 'Gagal mengambil status magang')
        setMagangStatuses([])
        return
      }
      
      const result = await response.json()
      
      if (result.success && result.magangStatuses) {
        setMagangStatuses(result.magangStatuses)
      } else {
        setMagangStatuses([])
      }
    } catch (error) {
      setApiError('Terjadi kesalahan jaringan')
      setMagangStatuses([])
    } finally {
      setIsLoadingStatus(false)
    }
  }

  useEffect(() => {
    fetchMagangStatus()
  }, [])

  // Update URL ketika state berubah
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (page > 1) params.set('page', page.toString())
    else params.delete('page')
    
    if (limit !== 10) params.set('limit', limit.toString())
    else params.delete('limit')
    
    if (search) params.set('search', search)
    else params.delete('search')

    router.replace(`?${params.toString()}`, { scroll: false })
  }, [page, limit, search, router, searchParams])

  // Refresh data ketika URL berubah
  useEffect(() => {
    const fetchDudiData = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: search,
        })

        const response = await fetch(`/api/auth/dudi?${params}`, {
          cache: "no-store",
        })
        
        if (response.ok) {
          const result = await response.json()
          setData(result)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDudiData()
  }, [page, limit, search])

  // Helper: Cek apakah siswa punya magang aktif
  const hasActiveMagang = (): boolean => {
    const activeStatuses = ['pending', 'diterima', 'berlangsung']
    const hasActive = magangStatuses.some(m => activeStatuses.includes(m.status.toLowerCase()))
    return hasActive
  }

  // Helper: Get status magang untuk DUDI tertentu
  const getMagangStatusForDudi = (dudiId: string): string | null => {
    const status = magangStatuses.find(m => m.dudiId === dudiId)
    return status?.status.toLowerCase() || null
  }

  // Helper: Get full magang info untuk DUDI tertentu
  const getMagangInfoForDudi = (dudiId: string): MagangStatus | null => {
    return magangStatuses.find(m => m.dudiId === dudiId) || null
  }

  // Helper: Cek apakah DUDI ini adalah tempat magang aktif siswa
  const isMyActiveDudi = (dudiId: string): boolean => {
    const status = getMagangStatusForDudi(dudiId)
    const activeStatuses = ['pending', 'diterima', 'berlangsung']
    return status ? activeStatuses.includes(status) : false
  }

  const handleDetail = (dudi: Dudi) => {
    setSelectedDudi(dudi)
    setIsDetailOpen(true)
  }

  const handleDaftar = async (dudiId: string) => {
    setLoadingDaftar(dudiId)

    try {
      const response = await fetch(`/api/auth/dudi/${dudiId}/daftar`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (response.ok) {
        toast.success(result.message || "Pendaftaran berhasil dikirim!")
        
        await fetchMagangStatus()
        
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: search,
        })
        const refreshResponse = await fetch(`/api/auth/dudi?${params}`)
        if (refreshResponse.ok) {
          const newData = await refreshResponse.json()
          setData(newData)
        }
      } else {
        toast.error(result.error || 'Gagal mendaftar magang')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Terjadi kesalahan saat mendaftar')
    } finally {
      setLoadingDaftar(null)
    }
  }

  const getStatusBadge = (status: string) => {
    if (status === "Aktif" || status === "aktif") {
      return (
        <Badge className="bg-green-500 hover:bg-green-600 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Aktif
        </Badge>
      )
    } else if (status === "Pending" || status === "pending") {
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Menunggu Verifikasi
        </Badge>
      )
    } else {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <XCircle className="w-3 h-3" />
          Tidak Aktif
        </Badge>
      )
    }
  }

  // Render button berdasarkan kondisi
  const renderDaftarButton = (dudi: Dudi, isModal: boolean = false) => {
    const slotTerisi = dudi._count.magang
    const kuotaTotal = dudi.koutaMagang
    const isKuotaPenuh = slotTerisi >= kuotaTotal
    const isDudiPending = dudi.status === "Pending" || dudi.status === "pending"
    
    const magangStatus = getMagangStatusForDudi(dudi.id)
    const isMyDudi = isMyActiveDudi(dudi.id)
    const hasActiveStatus = hasActiveMagang()

    // Jika ini DUDI tempat siswa magang aktif
    if (isMyDudi) {
      if (magangStatus === 'berlangsung') {
        return (
          <Button
            className={`${isModal ? 'flex-1' : 'flex-1'} bg-green-600 hover:bg-green-700 flex items-center gap-2`}
            disabled
          >
            <CheckCircle className="w-4 h-4" />
            Sedang Magang
          </Button>
        )
      }
      if (magangStatus === 'diterima') {
        return (
          <Button
            className={`${isModal ? 'flex-1' : 'flex-1'} bg-blue-600 hover:bg-blue-700 flex items-center gap-2`}
            disabled
          >
            <CheckCircle className="w-4 h-4" />
            Diterima
          </Button>
        )
      }
      if (magangStatus === 'pending') {
        return (
          <Button
            className={`${isModal ? 'flex-1' : 'flex-1'} bg-yellow-600 hover:bg-yellow-700 flex items-center gap-2`}
            disabled
          >
            <Clock className="w-4 h-4" />
            Menunggu Persetujuan
          </Button>
        )
      }
    }

    // Jika kuota penuh
    if (isKuotaPenuh && !isMyDudi) {
      return (
        <Button
          className={`${isModal ? 'flex-1' : 'flex-1'} bg-red-600 hover:bg-red-700 cursor-not-allowed flex items-center gap-2`}
          disabled
          title="Kuota magang penuh"
        >
          <Ban className="w-4 h-4" />
          Penuh
        </Button>
      )
    }

    // Jika siswa sudah punya magang aktif di DUDI lain
    if (hasActiveStatus && !isMyDudi) {
      return (
        <Button
          className={`${isModal ? 'flex-1' : 'flex-1'} bg-gray-400 hover:bg-gray-400 cursor-not-allowed flex items-center gap-2`}
          disabled
          title="Anda sudah memiliki magang aktif di DUDI lain"
        >
          <XCircle className="w-4 h-4" />
          Tidak Bisa Daftar
        </Button>
      )
    }

    // Jika DUDI masih pending verifikasi
    if (isDudiPending) {
      return (
        <Button
          className={`${isModal ? 'flex-1' : 'flex-1'} bg-gray-400 hover:bg-gray-400 cursor-not-allowed flex items-center gap-2`}
          disabled
        >
          <Clock className="w-4 h-4" />
          DUDI Belum Aktif
        </Button>
      )
    }

    // Button normal untuk daftar
    return (
      <Button
        className={`${isModal ? 'flex-1' : 'flex-1'} bg-cyan-500 hover:bg-cyan-600 flex items-center gap-2`}
        onClick={() => {
          handleDaftar(dudi.id)
          if (isModal) setIsDetailOpen(false)
        }}
        disabled={loadingDaftar === dudi.id}
      >
        {loadingDaftar === dudi.id ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading...
          </>
        ) : (
          <>
            <CheckCircle className="w-4 h-4" />
            Daftar
          </>
        )}
      </Button>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex justify-center items-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-cyan-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat data DUDI...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Daftar DUDI</h1>
          <p className="text-gray-600 mt-2">
            Pilih tempat magang yang sesuai dengan minat Anda
          </p>
        </div>

        {/* Error Alert */}
        {apiError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
            <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-900">
                Gagal memuat status magang
              </p>
              <p className="text-sm text-red-700 mt-1">
                {apiError}
              </p>
              <Button 
                size="sm" 
                variant="outline" 
                className="mt-2"
                onClick={fetchMagangStatus}
              >
                Coba Lagi
              </Button>
            </div>
          </div>
        )}

        {/* Info Alert jika ada magang aktif */}
        {hasActiveMagang() && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900">
                Anda memiliki magang aktif
              </p>
              <p className="text-sm text-blue-700 mt-1">
                Anda tidak dapat mendaftar ke DUDI lain karena sudah memiliki magang yang sedang berjalan atau menunggu persetujuan.
              </p>
            </div>
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total DUDI</p>
                  <p className="text-2xl font-bold text-gray-900">{data.totalDudi}</p>
                </div>
                <Building2 className="w-8 h-8 text-cyan-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">DUDI Aktif</p>
                  <p className="text-2xl font-bold text-green-600">{data.totalDudiAktif}</p>
                </div>
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Siswa Magang</p>
                  <p className="text-2xl font-bold text-purple-600">{data.siswaMagang}</p>
                </div>
                <User className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="flex justify-between items-center mb-6 space-x-4">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setPage(1)
                setSearch(searchInput)
              }
            }}
            placeholder="Cari perusahaan, alamat, penanggung jawab..."
            className="p-2 border border-gray-300 rounded-lg w-1/3 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* DUDI List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {data.daftarDudi.map((dudi) => {
            const slotTerisi = dudi._count.magang
            const kuotaTotal = dudi.koutaMagang
            const percentage = (slotTerisi / kuotaTotal) * 100
            const isMyDudi = isMyActiveDudi(dudi.id)
            const magangStatus = getMagangStatusForDudi(dudi.id)
            const isKuotaPenuh = slotTerisi >= kuotaTotal

            return (
              <Card
                key={dudi.id}
                className={`hover:shadow-lg transition-all duration-300 ${
                  isMyDudi 
                    ? 'ring-2 ring-cyan-500 bg-cyan-50/50 shadow-xl' 
                    : isKuotaPenuh
                    ? 'ring-2 ring-red-500 bg-red-50/50 shadow-xl'
                    : ''
                }`}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className={`p-3 rounded-lg ${
                        isMyDudi 
                          ? 'bg-cyan-600 shadow-lg' 
                          : isKuotaPenuh && !isMyDudi
                          ? 'bg-red-600 shadow-lg'
                          : 'bg-cyan-500'
                      }`}>
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">
                          {dudi.nama}
                        </h3>
                        <p className="text-sm text-cyan-500">
                          {dudi.kategori || 'Tidak ada kategori'}
                        </p>
                      </div>
                    </div>
                    {isMyDudi && magangStatus ? (
                      <Badge className={
                        magangStatus === 'berlangsung' 
                          ? 'bg-green-500 hover:bg-green-600 text-white flex items-center gap-1'
                          : magangStatus === 'diterima'
                          ? 'bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-1'
                          : 'bg-yellow-500 hover:bg-yellow-600 text-white flex items-center gap-1'
                      }>
                        {magangStatus === 'berlangsung' && (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Sedang Magang
                          </>
                        )}
                        {magangStatus === 'diterima' && (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Diterima
                          </>
                        )}
                        {magangStatus === 'pending' && (
                          <>
                            <Clock className="w-3 h-3" />
                            Pending
                          </>
                        )}
                      </Badge>
                    ) : isKuotaPenuh ? (
                      <Badge className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1">
                        <Ban className="w-3 h-3" />
                        Penuh
                      </Badge>
                    ) : null}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start space-x-2 text-gray-600">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{dudi.alamat}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <User className="w-4 h-4 flex-shrink-0" />
                      <span>PIC: {dudi.penanggungJawab}</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Kuota Magang</span>
                      <span className={`font-semibold ${
                        isKuotaPenuh ? 'text-red-600' : 'text-gray-900'
                      }`}>
                        {slotTerisi}/{kuotaTotal}
                      </span>
                    </div>
                    <Progress 
                      value={percentage} 
                      className={`h-2 ${
                        isKuotaPenuh ? '[&>div]:bg-red-500' : ''
                      }`} 
                    />
                    <p className={`text-xs mt-1 font-medium flex items-center gap-1 ${
                      isKuotaPenuh ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {isKuotaPenuh ? (
                        <>
                          <Ban className="w-3 h-3" />
                          Kuota penuh - tidak dapat menerima pendaftar baru
                        </>
                      ) : (
                        `${slotTerisi} slot terisi`
                      )}
                    </p>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleDetail(dudi)}
                    >
                      Detail
                    </Button>
                    {renderDaftarButton(dudi)}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {data.daftarDudi.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada DUDI tersedia</h3>
            <p className="text-gray-500">Belum ada perusahaan yang terdaftar untuk magang.</p>
          </div>
        )}

        {/* Pagination */}
        {data.daftarDudi.length > 0 && (
          <div className="flex justify-between items-center text-sm text-gray-600 pt-4 border-t border-gray-200">
            <p>
              Menampilkan{" "}
              {(data.page - 1) * data.limit + 1} sampai{" "}
              {Math.min(data.page * data.limit, data.total)}{" "}
              dari {data.total} entri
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
              {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => (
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
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedDudi && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`p-3 rounded-lg ${
                      isMyActiveDudi(selectedDudi.id) 
                        ? 'bg-cyan-600' 
                        : (selectedDudi._count.magang >= selectedDudi.koutaMagang && !isMyActiveDudi(selectedDudi.id))
                        ? 'bg-red-600'
                        : 'bg-cyan-500'
                    }`}>
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <DialogTitle className="text-xl">
                        {selectedDudi.nama}
                      </DialogTitle>
                      <p className="text-sm text-cyan-500 mt-1">
                        {selectedDudi.kategori || 'Tidak ada kategori'}
                      </p>
                    </div>
                  </div>
                  {(() => {
                    const isMyDudi = isMyActiveDudi(selectedDudi.id)
                    const magangStatus = getMagangStatusForDudi(selectedDudi.id)
                    const isKuotaPenuh = selectedDudi._count.magang >= selectedDudi.koutaMagang
                    
                    if (isMyDudi && magangStatus) {
                      if (magangStatus === 'berlangsung') {
                        return (
                          <Badge className="bg-green-500 hover:bg-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Sedang Magang
                          </Badge>
                        )
                      }
                      if (magangStatus === 'diterima') {
                        return (
                          <Badge className="bg-blue-500 hover:bg-blue-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Diterima
                          </Badge>
                        )
                      }
                      if (magangStatus === 'pending') {
                        return (
                          <Badge className="bg-yellow-500 hover:bg-yellow-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Pending
                          </Badge>
                        )
                      }
                    }
                    
                    if (isKuotaPenuh && !isMyDudi) {
                      return (
                        <Badge className="bg-red-500 hover:bg-red-600 flex items-center gap-1">
                          <Ban className="w-3 h-3" />
                          Penuh
                        </Badge>
                      )
                    }
                    
                    if (selectedDudi.status === "Pending" || selectedDudi.status === "pending") {
                      return (
                        <Badge className="bg-yellow-500 hover:bg-yellow-600 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Menunggu Verifikasi
                        </Badge>
                      )
                    }
                    return null
                  })()}
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Tentang Perusahaan
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {selectedDudi.tentang_perusahaan || 'Tidak ada informasi tentang perusahaan'}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Informasi Kontak
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Alamat</p>
                        <p className="text-sm text-gray-900">
                          {selectedDudi.alamat}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-start space-x-3">
                        <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Telepon</p>
                          <p className="text-sm text-gray-900">
                            {selectedDudi.telepon}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-sm text-gray-900">
                            {selectedDudi.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <User className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">
                          Penanggung Jawab
                        </p>
                        <p className="text-sm text-gray-900">
                          {selectedDudi.penanggungJawab}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Informasi Magang
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Bidang Usaha
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {selectedDudi.kategori || 'Tidak ada kategori'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Kuota Magang
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {selectedDudi._count.magang}/
                        {selectedDudi.koutaMagang}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Slot Tersisa
                      </span>
                      <span className={`text-sm font-medium ${
                        (selectedDudi.koutaMagang - selectedDudi._count.magang) > 0 
                          ? 'text-cyan-600' 
                          : 'text-red-600'
                      }`}>
                        {selectedDudi.koutaMagang - selectedDudi._count.magang} slot
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Status
                      </span>
                      {getStatusBadge(selectedDudi.status)}
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setIsDetailOpen(false)}
                  >
                    Tutup
                  </Button>
                  {renderDaftarButton(selectedDudi, true)}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}