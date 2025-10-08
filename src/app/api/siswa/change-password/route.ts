// FILE: /app/api/siswa/change-password/route.ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as jose from "jose"
import argon2 from "argon2"

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("JWT_SECRET not configured")
  const secretKey = new TextEncoder().encode(secret)
  const { payload } = await jose.jwtVerify(token, secretKey)
  return payload
}

// POST - Change password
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
    const { currentPassword, newPassword, confirmPassword } = body

    // Validasi
    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json({ 
        error: "Semua field harus diisi" 
      }, { status: 400 })
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({ 
        error: "Password baru dan konfirmasi tidak cocok" 
      }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ 
        error: "Password minimal 6 karakter" 
      }, { status: 400 })
    }

    // Get user
    const user = await prisma.users.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 })
    }

    // Verifikasi password lama dengan argon2
    const isPasswordValid = await argon2.verify(user.password, currentPassword)
    if (!isPasswordValid) {
      return NextResponse.json({ 
        error: "Password lama tidak sesuai" 
      }, { status: 400 })
    }

    // Hash password baru dengan argon2
    const hashedPassword = await argon2.hash(newPassword)

    // Update password
    await prisma.users.update({
      where: { id: userId },
      data: {
        password: hashedPassword
      }
    })

    return NextResponse.json({
      success: true,
      message: "Password berhasil diubah"
    })

  } catch (error) {
    console.error('Error changing password:', error)
    return NextResponse.json({ 
      error: 'Terjadi kesalahan server' 
    }, { status: 500 })
  }
}

