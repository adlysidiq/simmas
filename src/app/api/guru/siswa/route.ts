// app/api/guru/siswa/route.ts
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

    // Ambil semua siswa yang belum punya magang aktif
    const siswaList = await prisma.siswa.findMany({
      where: {
        magang: {
          none: {
            status: {
              in: ['pending', 'berlangsung']
            }
          }
        }
      },
      select: {
        id: true,
        nama: true,
        nis: true,
        kelas: true,
        jurusan: true,
      },
      orderBy: {
        nama: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      data: siswaList
    })

  } catch (error) {
    console.error("Error fetching siswa:", error)
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 })
  }
}