// FILE: /app/api/siswa/profile/route.ts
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

// GET - Ambil data profile siswa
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

    // Get user dan siswa data
    const user = await prisma.users.findUnique({
      where: { id: userId },
      include: {
        siswa: true
      }
    })

    if (!user || !user.siswa) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 })
    }

    // Hapus password dari response
    const { password, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      data: {
        user: userWithoutPassword,
        siswa: user.siswa
      }
    })

  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// PUT - Update profile siswa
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

    if (decoded.role !== "siswa") {
      return NextResponse.json({ error: "Hanya siswa yang dapat mengakses" }, { status: 403 })
    }

    const userId = parseInt(decoded.id as string)
    const body = await request.json()
    const { name, email, nama, nis, kelas, jurusan, alamat, telepon } = body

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

    // Get siswa data
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId }
    })

    if (!siswa) {
      return NextResponse.json({ error: "Data siswa tidak ditemukan" }, { status: 404 })
    }

    // Update user
    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        name,
        email
      }
    })

    // Update siswa
    const updatedSiswa = await prisma.siswa.update({
      where: { id: siswa.id },
      data: {
        nama,
        ...(nis && { nis }),
        ...(kelas && { kelas }),
        ...(jurusan && { jurusan }),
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
        siswa: updatedSiswa
      }
    })

  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}