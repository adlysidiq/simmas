// app/api/guru/magang/options/route.ts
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

    if (decoded.role !== "guru" && decoded.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Ambil list siswa yang belum punya magang aktif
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

    // Ambil list guru
    const guruList = await prisma.guru.findMany({
      select: {
        id: true,
        nama: true,
        nip: true,
      },
      orderBy: {
        nama: 'asc'
      }
    })

    // Ambil list DUDI aktif
    const dudiList = await prisma.dudi.findMany({
      where: {
        status: 'aktif'
      },
      select: {
        id: true,
        nama_perusahaan: true,
        alamat: true,
        kouta: true,
        _count: {
          select: {
            magang: {
              where: {
                status: 'berlangsung'
              }
            }
          }
        }
      },
      orderBy: {
        nama_perusahaan: 'asc'
      }
    })

    // Filter DUDI yang masih punya kuota
    const dudiAvailable = dudiList.filter(d => {
      const kuotaTerisi = d._count.magang
      const kuotaTotal = d.kouta || 0
      return kuotaTerisi < kuotaTotal
    })

    return NextResponse.json({
      success: true,
      data: {
        siswa: siswaList,
        guru: guruList,
        dudi: dudiAvailable
      }
    })

  } catch (error) {
    console.error("Error fetching options:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}