// API Route: /api/siswa/logbook/[id]/route.ts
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

    if (decoded.role !== "siswa") {
      return NextResponse.json({ error: "Hanya siswa yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    const logbookId = parseInt(params.id)

    // Get siswa
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId }
    })

    if (!siswa) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 })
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

    // Verify ownership
    if (logbook.magang.siswa_id !== siswa.id) {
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

// PUT - Update Logbook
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

    if (decoded.role !== "siswa") {
      return NextResponse.json({ error: "Hanya siswa yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    const logbookId = parseInt(params.id)
    const body = await request.json()
    const { tanggal, kegiatan, kendala, file } = body

    // Validation
    if (!tanggal || !kegiatan) {
      return NextResponse.json({ error: "Tanggal dan kegiatan wajib diisi" }, { status: 400 })
    }

    if (kegiatan.length < 50) {
      return NextResponse.json({ error: "Deskripsi kegiatan minimal 50 karakter" }, { status: 400 })
    }

    // Get siswa
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId }
    })

    if (!siswa) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 })
    }

    // Get existing logbook
    const existingLogbook = await prisma.logbook.findUnique({
      where: { id: logbookId },
      include: {
        magang: {
          include: { siswa: true }
        }
      }
    })

    if (!existingLogbook) {
      return NextResponse.json({ error: "Jurnal tidak ditemukan" }, { status: 404 })
    }

    // Verify ownership
    if (existingLogbook.magang.siswa_id !== siswa.id) {
      return NextResponse.json({ error: "Anda tidak memiliki akses ke jurnal ini" }, { status: 403 })
    }

    // Check if logbook can be edited
    if (existingLogbook.status_verifikasi === 'disetujui') {
      return NextResponse.json({ 
        error: "Jurnal yang sudah disetujui tidak dapat diubah" 
      }, { status: 400 })
    }

    // Update logbook
    const updatedLogbook = await prisma.logbook.update({
      where: { id: logbookId },
      data: {
        tanggal: new Date(tanggal),
        kegiatan,
        kendala: kendala || null,
        file: file || null,
        status_verifikasi: 'pending', // Reset to pending when edited
        catatan_guru: null, // Clear previous feedback
        catatan_dudi: null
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
      message: "Jurnal berhasil diperbarui",
      data: updatedLogbook
    })

  } catch (error) {
    console.error('Error updating logbook:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// DELETE - Delete Logbook
export async function DELETE(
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

    if (decoded.role !== "siswa") {
      return NextResponse.json({ error: "Hanya siswa yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    const logbookId = parseInt(params.id)

    // Get siswa
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId }
    })

    if (!siswa) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 })
    }

    // Get logbook
    const logbook = await prisma.logbook.findUnique({
      where: { id: logbookId },
      include: {
        magang: {
          include: { siswa: true }
        }
      }
    })

    if (!logbook) {
      return NextResponse.json({ error: "Jurnal tidak ditemukan" }, { status: 404 })
    }

    // Verify ownership
    if (logbook.magang.siswa_id !== siswa.id) {
      return NextResponse.json({ error: "Anda tidak memiliki akses ke jurnal ini" }, { status: 403 })
    }

    // Check if logbook can be deleted (only pending or rejected)
    if (logbook.status_verifikasi === 'disetujui') {
      return NextResponse.json({ 
        error: "Jurnal yang sudah disetujui tidak dapat dihapus" 
      }, { status: 400 })
    }

    // Delete logbook
    await prisma.logbook.delete({
      where: { id: logbookId }
    })

    return NextResponse.json({
      success: true,
      message: "Jurnal berhasil dihapus"
    })

  } catch (error) {
    console.error('Error deleting logbook:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}