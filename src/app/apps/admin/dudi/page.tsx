// app/apps/admin/dudi/page.tsx
import AppLayout from '@/components/layout/AppLayout'
import DudiClient from './DudiClient'

async function getDudiData(page: number = 1, limit: number = 5, search: string = "") {
  try {
    const res = await fetch(
      `/api/auth/dudi?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`,
      {
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
      }
    )

    if (!res.ok) {
      throw new Error(`Failed to fetch data: ${res.status}`)
    }

    return await res.json()
  } catch (error) {
    return {
      totalDudi: 0,
      totalDudiAktif: 0,
      totalDudiMati: 0,
      siswaMagang: 0,
      daftarDudi: [],
      page: 1,
      limit: limit,
      total: 0,
      totalPages: 1,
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

export default async function DudiPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = parseInt(params.page || "1")
  const limit = parseInt(params.limit || "10") 
  const search = params.search || ""

  const data = await getDudiData(page, limit, search)

  return (
    <AppLayout>
      <DudiClient 
        initialData={data}
        initialPage={page}
        initialLimit={limit}
        initialSearch={search}
      />
    </AppLayout>
  )
}