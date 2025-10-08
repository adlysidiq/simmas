// app/api/guru/list/route.ts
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

    if (decoded.role !== "siswa") {
      return NextResponse.json(
        { error: "Hanya guru yang dapat mengakses" },
        { status: 403 }
      )
    }

    const userId = parseInt(decoded.id as string)

    // Ambil user by ID + include data guru
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        guru: {
          select: {
            id: true,
            nama: true,
            nip: true,
            alamat: true,
            telepon: true,
          },
        },
      },
    })

    if (!user || !user.guru) {
      return NextResponse.json(
        { error: "Data guru tidak ditemukan" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.guru.id,
        nama: user.guru.nama,
        nip: user.guru.nip,
        alamat: user.guru.alamat,
        telepon: user.guru.telepon,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
      },
    })
  } catch (error) {
    console.error("Error fetching guru:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}
