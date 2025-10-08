// app/apps/guru/magang/page.tsx
import { cookies } from "next/headers"
import * as jose from "jose"
import { redirect } from "next/navigation"
import AppLayout from "@/components/layout/AppLayout"
import ManajemenMagangClient from "./ManajemenMagangClient"

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("JWT_SECRET not configured")
  const secretKey = new TextEncoder().encode(secret)
  const { payload } = await jose.jwtVerify(token, secretKey)
  return payload
}

async function getMagangData(page: number, limit: number, search: string, status: string, token: string) {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search,
      status,
    })

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"

    const res = await fetch(`${baseUrl}/api/guru/magang?${params}`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!res.ok) {
      throw new Error("Failed to fetch data")
    }

    return await res.json()
  } catch (error) {
    console.error("Error fetching magang data:", error)
    return {
      success: false,
      data: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
      },
      stats: {
        totalSiswa: 0,
        aktif: 0,
        selesai: 0,
        pending: 0,
      },
    }
  }
}

interface PageProps {
  searchParams: Promise<{
    page?: string
    limit?: string
    search?: string
    status?: string
  }>
}

export default async function ManajemenMagangPage({ searchParams: searchParamsPromise }: PageProps) {
  const searchParams = await searchParamsPromise

  const cookieStore = await cookies()
  const token = cookieStore.get("accessToken")?.value

  if (!token) {
    redirect("/login")
  }

  try {
    const decoded = await verifyToken(token)
    if (decoded.role !== "guru") {
      redirect("/unauthorized")
    }
  } catch (error) {
    redirect("/login")
  }

  const page = parseInt(searchParams.page || "1")
  const limit = parseInt(searchParams.limit || "10")
  const search = searchParams.search || ""
  const status = searchParams.status || ""

  const data = await getMagangData(page, limit, search, status, token)

  return (
    <AppLayout>
      <ManajemenMagangClient
        initialData={data}
        initialPage={page}
        initialLimit={limit}
        initialSearch={search}
        initialStatus={status}
      />
    </AppLayout>
  )
}
