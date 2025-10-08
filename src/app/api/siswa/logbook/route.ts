// API Route: /api/siswa/logbook/route.ts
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

// GET - List Logbook dengan Filter & Pagination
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

    if (decoded.role !== "siswa") {
      return NextResponse.json({ error: "Hanya siswa yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    
    // Get query params
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const bulan = searchParams.get('bulan')
    const tahun = searchParams.get('tahun')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Get siswa data
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId },
      include: {
        magang: {
          where: { status: { in: ['berlangsung', 'selesai', 'diterima'] } },
          orderBy: { created_at: 'desc' },
          take: 1
        }
      }
    })

    if (!siswa || !siswa.magang[0]) {
      return NextResponse.json({ error: "Data magang tidak ditemukan" }, { status: 404 })
    }

    const magangId = siswa.magang[0].id

    // Build filter
    const where: any = { magang_id: magangId }
    
    if (status) {
      where.status_verifikasi = status
    }

    if (bulan && tahun) {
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
            dudi: true,
            guru: true,
            siswa: true
          }
        }
      },
      orderBy: { tanggal: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    // Get statistics
    const stats = await prisma.logbook.groupBy({
      by: ['status_verifikasi'],
      where: { magang_id: magangId },
      _count: true
    })

    const statistics = {
      total: total,
      disetujui: stats.find(s => s.status_verifikasi === 'disetujui')?._count || 0,
      menunggu: stats.find(s => s.status_verifikasi === 'pending')?._count || 0,
      ditolak: stats.find(s => s.status_verifikasi === 'ditolak')?._count || 0
    }

    // Check if today's logbook exists
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayLogbook = await prisma.logbook.findFirst({
      where: {
        magang_id: magangId,
        tanggal: {
          gte: today,
          lt: tomorrow
        }
      }
    })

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
      hasLogbookToday: !!todayLogbook
    })

  } catch (error) {
    console.error('Error fetching logbooks:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// POST - Create Logbook
export async function POST(request: NextRequest) {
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

    if (decoded.role !== "siswa") {
      return NextResponse.json({ error: "Hanya siswa yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    const body = await request.json()
    const { tanggal, kegiatan, kendala, file } = body

    // Validation
    if (!tanggal || !kegiatan) {
      return NextResponse.json({ error: "Tanggal dan kegiatan wajib diisi" }, { status: 400 })
    }

    if (kegiatan.length < 50) {
      return NextResponse.json({ error: "Deskripsi kegiatan minimal 50 karakter" }, { status: 400 })
    }

    // Get siswa & magang
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId },
      include: {
        magang: {
          where: { status: { in: ['berlangsung', 'diterima'] } },
          orderBy: { created_at: 'desc' },
          take: 1
        }
      }
    })

    if (!siswa || !siswa.magang[0]) {
      return NextResponse.json({ error: "Data magang tidak ditemukan" }, { status: 404 })
    }

    const magangId = siswa.magang[0].id

    // Check if logbook for this date already exists
    const existingLogbook = await prisma.logbook.findFirst({
      where: {
        magang_id: magangId,
        tanggal: new Date(tanggal)
      }
    })

    if (existingLogbook) {
      return NextResponse.json({ error: "Jurnal untuk tanggal ini sudah ada" }, { status: 400 })
    }

    // Create logbook
    const logbook = await prisma.logbook.create({
      data: {
        magang_id: magangId,
        tanggal: new Date(tanggal),
        kegiatan,
        kendala: kendala || null,
        file: file || null,
        status_verifikasi: 'pending'
      },
      include: {
        magang: {
          include: {
            dudi: true,
            guru: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: "Jurnal berhasil ditambahkan",
      data: logbook
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating logbook:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}