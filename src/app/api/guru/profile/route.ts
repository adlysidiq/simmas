// FILE: /app/api/guru/profile/route.ts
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

// GET - Ambil data profile guru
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

    // Get user dan guru data
    const user = await prisma.users.findUnique({
      where: { id: userId },
      include: {
        guru: true
      }
    })

    if (!user || !user.guru) {
      return NextResponse.json({ error: "Data guru tidak ditemukan" }, { status: 404 })
    }

    // Hapus password dari response
    const { password, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      data: {
        user: userWithoutPassword,
        guru: user.guru
      }
    })

  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// PUT - Update profile guru
export async function PUT(request: NextRequest) {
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
    const body = await request.json()
    const { name, email, nama, nip, alamat, telepon } = body

    // Validasi
    if (!name || !email || !nama) {
      return NextResponse.json({ error: "Nama wajib diisi" }, { status: 400 })
    }

    // Cek apakah email sudah digunakan user lain
    if (email) {
      const existingUser = await prisma.users.findFirst({
        where: {
          email,
          NOT: { id: userId }
        }
      })

      if (existingUser) {
        return NextResponse.json({ error: "Email sudah digunakan" }, { status: 400 })
      }
    }

    // Get guru data
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId }
    })

    if (!guru) {
      return NextResponse.json({ error: "Data guru tidak ditemukan" }, { status: 404 })
    }

    // Update user
    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        name,
        email
      }
    })

    // Update guru
    const updatedGuru = await prisma.guru.update({
      where: { id: guru.id },
      data: {
        nama,
        ...(nip && { nip }),
        ...(alamat && { alamat }),
        ...(telepon && { telepon })
      }
    })

    return NextResponse.json({
      success: true,
      message: "Profile berhasil diupdate",
      data: {
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role
        },
        guru: updatedGuru
      }
    })

  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}