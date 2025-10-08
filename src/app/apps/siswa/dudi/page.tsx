// app/apps/siswa/dudi/page.tsx
import AppLayout from '@/components/layout/AppLayout'
import SiswaDudiClient from './SiswaDudiClient'

async function getDudiData(page: number = 1, limit: number = 6, search: string = "") {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const res = await fetch(
      `${baseUrl}/api/auth/dudi?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`,
      { 
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
      }
    )

    if (!res.ok) {
      throw new Error(`Gagal mengambil data DUDI: ${res.status}`)
    }

    return await res.json()
  } catch (error) {
    console.error("Error fetching DUDI data:", error)
    return {
      daftarDudi: [],
      page: 1,
      limit: limit,
      total: 0,
      totalPages: 1,
      totalDudi: 0,
      totalDudiAktif: 0,
      totalDudiMati: 0,
      siswaMagang: 0,
      data_per_dudi: [],
      rata_rata_siswa: 0,
    }
  }
}

interface PageProps {
  searchParams: {
    page?: string
    limit?: string
    search?: string
  }
}

export default async function SiswaDudiPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = parseInt(params.page || "1")
  const limit = parseInt(params.limit || "10")
  const search = params.search || ""

  const data = await getDudiData(page, limit, search)

  return (
    <AppLayout>
      <SiswaDudiClient 
        initialData={data}
        initialPage={page}
        initialLimit={limit}
        initialSearch={search}
      />
    </AppLayout>
  )
}