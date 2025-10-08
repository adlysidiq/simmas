// API Route: /api/guru/logbook/route.ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as jose from "jose"

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("JWT_SECRET not configured")
  const secretKey = new TextEncoder().encode(secret)
  const { payload } = await jose.jwtVerify(token, secretKey)
  return payload
}

// GET - List Logbook Siswa Bimbingan dengan Filter & Pagination
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("accessToken")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let decoded
    try {
      decoded = await verifyToken(token)
    } catch (error) {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 401 })
    }

    if (decoded.role !== "guru") {
      return NextResponse.json({ error: "Hanya guru yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    
    // Get query params
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const bulan = searchParams.get('bulan')
    const tahun = searchParams.get('tahun')
    const tanggal = searchParams.get('tanggal')
    const siswaId = searchParams.get('siswa_id')
    const search = searchParams.get('search') // TAMBAHAN: Search query
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Get guru data
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId }
    })

    if (!guru) {
      return NextResponse.json({ error: "Data guru tidak ditemukan" }, { status: 404 })
    }

    // Build filter - PERBAIKAN: Gunakan struktur where yang benar
    const where: any = {
      magang: {
        guru_id: guru.id
      }
    }
    
    if (status) {
      where.status_verifikasi = status
    }

    // PERBAIKAN: Filter siswa_id harus di dalam magang
    if (siswaId) {
      where.magang.siswa_id = parseInt(siswaId)
    }

    // Filter by date
    if (tanggal) {
      const selectedDate = new Date(tanggal)
      selectedDate.setHours(0, 0, 0, 0)
      const nextDay = new Date(selectedDate)
      nextDay.setDate(nextDay.getDate() + 1)
      
      where.tanggal = {
        gte: selectedDate,
        lt: nextDay
      }
    } else if (bulan && tahun) {
      const startDate = new Date(parseInt(tahun), parseInt(bulan) - 1, 1)
      const endDate = new Date(parseInt(tahun), parseInt(bulan), 0, 23, 59, 59)
      where.tanggal = {
        gte: startDate,
        lte: endDate
      }
    } else if (tahun) {
      const startDate = new Date(parseInt(tahun), 0, 1)
      const endDate = new Date(parseInt(tahun), 11, 31, 23, 59, 59)
      where.tanggal = {
        gte: startDate,
        lte: endDate
      }
    }

    // Count total
    const total = await prisma.logbook.count({ where })

    // Get logbooks
    const logbooks = await prisma.logbook.findMany({
      where,
      include: {
        magang: {
          include: {
            siswa: true,
            dudi: true,
            guru: true
          }
        }
      },
      orderBy: { tanggal: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    // Get statistics - PERBAIKAN: Gunakan aggregation yang benar
    const allLogbooks = await prisma.logbook.findMany({
      where: {
        magang: {
          guru_id: guru.id
        }
      },
      select: {
        status_verifikasi: true
      }
    })

    const statistics = {
      total: allLogbooks.length,
      belum_diverifikasi: allLogbooks.filter(l => l.status_verifikasi === 'pending').length,
      disetujui: allLogbooks.filter(l => l.status_verifikasi === 'disetujui').length,
      ditolak: allLogbooks.filter(l => l.status_verifikasi === 'ditolak').length
    }

    // Get list of students under this guru - PERBAIKAN: Query yang lebih sederhana
    const magangList = await prisma.magang.findMany({
      where: {
        guru_id: guru.id
      },
      include: {
        siswa: {
          select: {
            id: true,
            nama: true,
            nis: true,
            kelas: true
          }
        }
      },
      distinct: ['siswa_id']
    })

    const siswaList = magangList.map(m => m.siswa)

    return NextResponse.json({
      success: true,
      data: logbooks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      statistics,
      siswaList
    })

  } catch (error) {
    console.error('Error fetching logbooks:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}