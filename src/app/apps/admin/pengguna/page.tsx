// app/apps/admin/pengguna/page.tsx
import AppLayout from '@/components/layout/AppLayout'
import ManajemenUserClient from './ManajemenUserClient'

async function getUserData(page: number = 1, limit: number = 5, search: string = "", role: string = "") {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search: search,
      role: role !== "Semua Role" ? role : "",
    })

    const res = await fetch(
      `${baseUrl}/api/auth/users?${params}`,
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
    console.error("Error fetching user data:", error)
    return {
      users: [],
      pagination: {
        page: page,
        limit: limit,
        total: 0,
        totalPages: 1,
      },
    }
  }
}

interface PageProps {
  searchParams: {
    page?: string
    limit?: string
    search?: string
    role?: string
  }
}

export default async function ManajemenUserPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = parseInt(params.page || "1")
  const limit = parseInt(params.limit || "5") 
  const search = params.search || ""
  const role = params.role || "Semua Role"

  const data = await getUserData(page, limit, search, role)

  return (
    <AppLayout>
      <ManajemenUserClient 
        initialData={data}
        initialPage={page}
        initialLimit={limit}
        initialSearch={search}
        initialRoleFilter={role}
      />
    </AppLayout>
  )
}