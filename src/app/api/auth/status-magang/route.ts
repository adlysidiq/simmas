// app/api/siswa/magang/status/route.ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as jose from "jose"

// Helper function untuk verify token
async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("JWT_SECRET not configured")
  }

  const secretKey = new TextEncoder().encode(secret)
  const { payload } = await jose.jwtVerify(token, secretKey)
  return payload
}

export async function GET(request: NextRequest) {
  try {
    // Ambil token dari cookie
    const token = request.cookies.get("accessToken")?.value
    
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized - Silakan login terlebih dahulu" },
        { status: 401 }
      )
    }

    // Verify token dan ambil user data
    let decoded
    try {
      decoded = await verifyToken(token)
    } catch (error) {
      return NextResponse.json(
        { error: "Token tidak valid atau expired" },
        { status: 401 }
      )
    }

    // Cek role user dari token
    if (decoded.role !== "siswa") {
      return NextResponse.json(
        { error: "Hanya siswa yang dapat mengakses endpoint ini" },
        { status: 403 }
      )
    }

    // Ambil userId dari token
    const userId = parseInt(decoded.id as string)

    // Cari siswa berdasarkan user_id dari cookie
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId },
      select: { id: true }
    })

    if (!siswa) {
      return NextResponse.json(
        { error: "Siswa tidak ditemukan" },
        { status: 404 }
      )
    }

    // Ambil semua status magang siswa
    const magangList = await prisma.magang.findMany({
      where: { siswa_id: siswa.id },
      select: {
        dudi_id: true,
        status: true,
      }
    })

    const magangStatuses = magangList.map(m => ({
      dudiId: m.dudi_id.toString(),
      status: m.status.toLowerCase()
    }))

    return NextResponse.json({ magangStatuses })
  } catch (error) {
    console.error("Error fetching magang status:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}