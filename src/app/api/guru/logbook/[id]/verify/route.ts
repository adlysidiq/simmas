// API Route: /api/guru/logbook/[id]/verify/route.ts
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

// GET - Detail Logbook
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const logbookId = parseInt(params.id)

    // Get guru
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId }
    })

    if (!guru) {
      return NextResponse.json({ error: "Data guru tidak ditemukan" }, { status: 404 })
    }

    // Get logbook
    const logbook = await prisma.logbook.findUnique({
      where: { id: logbookId },
      include: {
        magang: {
          include: {
            siswa: true,
            dudi: true,
            guru: true
          }
        }
      }
    })

    if (!logbook) {
      return NextResponse.json({ error: "Jurnal tidak ditemukan" }, { status: 404 })
    }

    // Verify this logbook belongs to guru's student
    if (logbook.magang.guru_id !== guru.id) {
      return NextResponse.json({ error: "Anda tidak memiliki akses ke jurnal ini" }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      data: logbook
    })

  } catch (error) {
    console.error('Error fetching logbook detail:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// PUT - Verifikasi Logbook (Setuju/Tolak + Catatan)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const logbookId = parseInt(params.id)
    const body = await request.json()
    const { status_verifikasi, catatan_guru } = body

    // Validation
    if (!status_verifikasi || !['disetujui', 'ditolak'].includes(status_verifikasi)) {
      return NextResponse.json({ 
        error: "Status verifikasi harus 'disetujui' atau 'ditolak'" 
      }, { status: 400 })
    }

    // Get guru
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId }
    })

    if (!guru) {
      return NextResponse.json({ error: "Data guru tidak ditemukan" }, { status: 404 })
    }

    // Get existing logbook
    const existingLogbook = await prisma.logbook.findUnique({
      where: { id: logbookId },
      include: {
        magang: {
          include: {
            siswa: true,
            guru: true
          }
        }
      }
    })

    if (!existingLogbook) {
      return NextResponse.json({ error: "Jurnal tidak ditemukan" }, { status: 404 })
    }

    // Verify this logbook belongs to guru's student
    if (existingLogbook.magang.guru_id !== guru.id) {
      return NextResponse.json({ error: "Anda tidak memiliki akses ke jurnal ini" }, { status: 403 })
    }

    // Update logbook
    const updatedLogbook = await prisma.logbook.update({
      where: { id: logbookId },
      data: {
        status_verifikasi,
        catatan_guru: catatan_guru || null
      },
      include: {
        magang: {
          include: {
            siswa: true,
            dudi: true,
            guru: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: status_verifikasi === 'disetujui' 
        ? "Jurnal berhasil disetujui" 
        : "Jurnal berhasil ditolak",
      data: updatedLogbook
    })

  } catch (error) {
    console.error('Error verifying logbook:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}