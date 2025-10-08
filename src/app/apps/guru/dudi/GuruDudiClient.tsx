// app/apps/guru/dudi/GuruDudiClient.tsx
"use client"

import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Building2, 
  Users, 
  Mail, 
  Phone, 
  Map, 
  User,
  TrendingUp,
  Loader2
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Progress } from "@/components/ui/progress"

interface Dudi {
  id: string
  nama: string
  alamat: string
  telepon: string
  email: string
  penanggungJawab: string
  status: string
  kategori: string
  koutaMagang: number
  siswaTerisi: number
  sisaKuota: number
  _count: {
    magang: number
  }
}

interface DudiData {
  daftarDudi: Dudi[]
  page: number
  limit: number
  total: number
  totalPages: number
  totalDudi: number
  totalDudiAktif: number
  totalDudiMati: number
  siswaMagang: number
  rataRataSiswaPerDudi: number
  dataPerDudi: Array<{
    dudi: string
    jumlah_siswa: number
    kuota: number
    sisa_kuota: number
    persentase_terisi: number
  }>
}

interface GuruDudiClientProps {
  initialData: DudiData
  initialPage: number
  initialLimit: number
  initialSearch: string
}

export default function GuruDudiClient({ 
  initialData, 
  initialPage, 
  initialLimit, 
  initialSearch 
}: GuruDudiClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [data, setData] = useState<DudiData>(initialData)
  const [isLoading, setIsLoading] = useState(false)
  
  const [page, setPage] = useState(initialPage)
  const [limit, setLimit] = useState(initialLimit)
  const [search, setSearch] = useState(initialSearch)
  const [searchInput, setSearchInput] = useState(initialSearch)

  // Update URL ketika state berubah
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (page > 1) params.set('page', page.toString())
    else params.delete('page')
    
    if (limit !== 5) params.set('limit', limit.toString())
    else params.delete('limit')
    
    if (search) params.set('search', search)
    else params.delete('search')

    router.replace(`?${params.toString()}`, { scroll: false })
  }, [page, limit, search, router, searchParams])

  // Refresh data ketika URL berubah
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: search,
        })

        const res = await fetch(`/api/guru/dudi?${params}`, {
          cache: "no-store",
        })

        if (res.ok) {
          const newData = await res.json()
          console.log("Guru DUDI Data received:", newData)
          setData(newData)
        } else {
          console.error("Failed to fetch Guru DUDI data:", res.status)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [page, limit, search])

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800">DUDI Bimbingan Saya</h1>
        <p className="text-gray-600 text-sm mt-1">
          Kelola dan pantau DUDI yang Anda bimbing
        </p>
      </div>
      
      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total DUDI Bimbingan */}
        <Card className="shadow-md rounded-lg hover:shadow-lg transition-shadow">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-600">Total DUDI</p>
              <p className="text-2xl font-bold text-sky-500 mt-2">
                {data.totalDudi}
              </p>
              <p className="text-gray-500 text-xs mt-1">Yang saya bimbing</p>
            </div>
            <Building2 className="text-sky-500" size={28} />
          </CardContent>
        </Card>

        {/* Total Siswa Magang */}
        <Card className="shadow-md rounded-lg hover:shadow-lg transition-shadow">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Siswa</p>
              <p className="text-2xl font-bold text-purple-500 mt-2">
                {data.siswaMagang}
              </p>
              <p className="text-gray-500 text-xs mt-1">Siswa magang aktif</p>
            </div>
            <Users className="text-purple-500" size={28} />
          </CardContent>
        </Card>

        {/* Rata-rata Siswa per DUDI */}
        <Card className="shadow-md rounded-lg hover:shadow-lg transition-shadow">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-600">Rata-rata/DUDI</p>
              <p className="text-2xl font-bold text-green-500 mt-2">
                {data.rataRataSiswaPerDudi}
              </p>
              <p className="text-gray-500 text-xs mt-1">Siswa per perusahaan</p>
            </div>
            <TrendingUp className="text-green-500" size={28} />
          </CardContent>
        </Card>

        {/* DUDI Aktif */}
        <Card className="shadow-md rounded-lg hover:shadow-lg transition-shadow">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-600">DUDI Aktif</p>
              <p className="text-2xl font-bold text-cyan-500 mt-2">
                {data.totalDudiAktif}
              </p>
              <p className="text-gray-500 text-xs mt-1">Dari {data.totalDudi} total</p>
            </div>
            <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center">
              <Building2 className="text-cyan-600" size={20} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daftar DUDI Section */}
      <div className="bg-white rounded-lg shadow-xl p-6 space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Daftar DUDI</h2>

        {/* Filter dan Search Bar */}
        <div className="flex justify-between items-center space-x-4">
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
          <div className="flex items-center space-x-2 text-gray-600">
            <span>Tampilkan:</span>
            <select
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={limit}
              onChange={(e) => {
                setPage(1)
                setLimit(Number(e.target.value))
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
          <table className="min-w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-2 font-semibold text-gray-700">Perusahaan</th>
                <th className="py-3 px-2 font-semibold text-gray-700">Kontak</th>
                <th className="py-3 px-2 font-semibold text-gray-700">Penanggung Jawab</th>
                <th className="py-3 px-2 font-semibold text-gray-700">Kuota Magang</th>
                <th className="py-3 px-2 font-semibold text-gray-700 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.daftarDudi.length > 0 ? (
                data.daftarDudi.map((dudi) => {
                  const persentase = (dudi.siswaTerisi / dudi.koutaMagang) * 100
                  const isKuotaPenuh = dudi.siswaTerisi >= dudi.koutaMagang

                  return (
                    <tr key={dudi.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-2">
                        <div className="flex items-center p-2 bg-white w-fit">
                          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-tr from-cyan-400 to-sky-500 text-white">
                            <Building2 size={20} className="text-white" />
                          </div>
                          <div className="flex flex-col p-2">
                            <div className="font-medium text-gray-900">
                              {dudi.nama}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <Map className="w-3 h-3 text-gray-500" />
                              {dudi.alamat || 'Tidak ada alamat'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-700 text-sm">{dudi.email}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-700 text-sm">
                            {dudi.telepon || 'Tidak ada telepon'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-700 text-sm">
                            {dudi.penanggungJawab || 'Tidak ada penanggung jawab'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="space-y-2 min-w-[180px]">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">
                              {dudi.siswaTerisi}/{dudi.koutaMagang} siswa
                            </span>
                            <span className={`font-semibold ${
                              isKuotaPenuh ? 'text-red-600' : 'text-cyan-600'
                            }`}>
                              {Math.round(persentase)}%
                            </span>
                          </div>
                          <Progress 
                            value={persentase} 
                            className={`h-2 ${
                              isKuotaPenuh ? '[&>div]:bg-red-500' : '[&>div]:bg-cyan-500'
                            }`}
                          />
                          <p className={`text-xs ${
                            isKuotaPenuh ? 'text-red-600' : 'text-gray-500'
                          }`}>
                            {isKuotaPenuh 
                              ? '🚫 Kuota penuh' 
                              : `${dudi.sisaKuota} slot tersisa`
                            }
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          dudi.status === 'Aktif'
                            ? 'bg-green-100 text-green-800'
                            : dudi.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {dudi.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 px-2 text-center">
                    <div className="text-gray-500 flex flex-col items-center">
                      <Building2 className="h-12 w-12 mb-2 opacity-50" />
                      <p className="font-medium">Tidak ada DUDI yang Anda bimbing</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Belum ada DUDI yang ditugaskan ke Anda
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data.daftarDudi.length > 0 && (
          <div className="flex justify-between items-center text-sm text-gray-600 pt-4 border-t border-gray-200">
            <p>
              Menampilkan{" "}
              {data.daftarDudi.length > 0
                ? (data.page - 1) * data.limit + 1
                : 0}{" "}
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
    </div>
  )
}