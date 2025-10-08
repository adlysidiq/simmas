// FILE: /app/api/guru/magang/[id]/route.ts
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

// PUT - Update data magang
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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
      return NextResponse.json(
        { error: "Hanya guru yang dapat mengupdate data magang" },
        { status: 403 }
      )
    }

    const userId = parseInt(decoded.id as string)
    const { id } = await params
    const magangId = parseInt(id)

    if (isNaN(magangId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 })
    }

    // Get data guru yang login
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId }
    })

    if (!guru) {
      return NextResponse.json({ 
        error: "Data guru tidak ditemukan" 
      }, { status: 404 })
    }

    const body = await request.json()
    const { tanggal_mulai, tanggal_selesai, status, nilai_akhir } = body

    // Cek apakah magang exists
    const existingMagang = await prisma.magang.findUnique({
      where: { id: magangId }
    })

    if (!existingMagang) {
      return NextResponse.json(
        { error: "Data magang tidak ditemukan" },
        { status: 404 }
      )
    }

    const updateData: any = {}
    
    if (tanggal_mulai) updateData.tanggal_mulai = new Date(tanggal_mulai)
    if (tanggal_selesai) updateData.tanggal_selesai = new Date(tanggal_selesai)
    if (status) updateData.status = status
    if (nilai_akhir !== undefined) updateData.nilai_akhir = parseFloat(nilai_akhir)

    if (existingMagang.guru_id === null) {
      updateData.guru_id = guru.id
    }

    // Update magang
    const updatedMagang = await prisma.magang.update({
      where: { id: magangId },
      data: updateData,
      include: {
        siswa: true,
        dudi: true,
        guru: true
      }
    })

    // Pesan yang berbeda jika guru baru di-assign
    const message = existingMagang.guru_id === null
      ? `Data magang berhasil diupdate dan Anda telah menjadi pembimbing siswa ${updatedMagang.siswa.nama}`
      : `Data siswa ${updatedMagang.siswa.nama} berhasil diperbarui`

    return NextResponse.json({
      success: true,
      message,
      auto_assigned: existingMagang.guru_id === null,
      data: updatedMagang
    })

  } catch (error) {
    console.error("Error updating magang:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}


// DELETE - Hapus data magang
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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
      return NextResponse.json(
        { error: "Hanya guru yang dapat menghapus data magang" },
        { status: 403 }
      )
    }

    const { id } = await params
    const magangId = parseInt(id)

    if (isNaN(magangId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 })
    }

    // Cek apakah magang exists
    const existingMagang = await prisma.magang.findUnique({
      where: { id: magangId },
      include: {
        logbooks: true
      }
    })

    if (!existingMagang) {
      return NextResponse.json(
        { error: "Data magang tidak ditemukan" },
        { status: 404 }
      )
    }

    // Hapus logbook terkait dulu
    if (existingMagang.logbooks.length > 0) {
      await prisma.logbook.deleteMany({
        where: { magang_id: magangId }
      })
    }

    // Hapus magang
    await prisma.magang.delete({
      where: { id: magangId }
    })

    return NextResponse.json({
      success: true,
      message: "Data magang berhasil dihapus"
    })

  } catch (error) {
    console.error("Error deleting magang:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}