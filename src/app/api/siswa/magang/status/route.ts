// src/app/api/siswa/magang/status/route.ts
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
    console.log('🔍 [Magang Status API] Request received')
    
    // Ambil token dari cookie
    const token = request.cookies.get("accessToken")?.value
    
    if (!token) {
      console.log('❌ [Magang Status API] No token found')
      return NextResponse.json(
        { error: "Unauthorized - Silakan login terlebih dahulu" },
        { status: 401 }
      )
    }

    // Verify token dan ambil user data
    let decoded
    try {
      decoded = await verifyToken(token)
      console.log('✅ [Magang Status API] Token verified:', { userId: decoded.id, role: decoded.role })
    } catch (error) {
      console.log('❌ [Magang Status API] Token verification failed:', error)
      return NextResponse.json(
        { error: "Token tidak valid atau expired" },
        { status: 401 }
      )
    }

    // Cek role user dari token
    if (decoded.role !== "siswa") {
      console.log('❌ [Magang Status API] Wrong role:', decoded.role)
      return NextResponse.json(
        { error: "Hanya siswa yang dapat mengakses endpoint ini" },
        { status: 403 }
      )
    }

    // Ambil userId dari token
    const userId = parseInt(decoded.id as string)
    console.log('🔍 [Magang Status API] Looking for siswa with user_id:', userId)

    // Cari siswa berdasarkan user_id dari cookie dengan relasi magang
    const siswa = await prisma.siswa.findUnique({
      where: { user_id: userId },
      select: { 
        id: true, 
        nama: true,
        nis: true,
        kelas: true,
        jurusan: true,
        magang: {
          orderBy: {
            created_at: 'desc'
          },
          take: 1, // Ambil magang terbaru
          include: {
            dudi: {
              select: {
                id: true,
                nama_perusahaan: true,
                alamat: true,
                telepon: true,
                penanggung_jawab: true
              }
            },
            guru: {
              select: {
                nama: true,
                nip: true,
                telepon: true
              }
            }
          }
        }
      }
    })

    if (!siswa) {
      console.log('❌ [Magang Status API] Siswa not found for user_id:', userId)
      return NextResponse.json(
        { error: "Data siswa tidak ditemukan" },
        { status: 404 }
      )
    }

    console.log('✅ [Magang Status API] Siswa found:', { siswaId: siswa.id, nama: siswa.nama })

    // Ambil semua status magang siswa untuk DUDI list page
    const allMagang = await prisma.magang.findMany({
      where: { siswa_id: siswa.id },
      select: {
        id: true,
        dudi_id: true,
        status: true,
        tanggal_mulai: true,
        tanggal_selesai: true,
        dudi: {
          select: {
            nama_perusahaan: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    })

    console.log('✅ [Magang Status API] Found', allMagang.length, 'magang records')

    // Format untuk DUDI list (array statuses)
    const magangStatuses = allMagang.map(m => ({
      dudiId: m.dudi_id.toString(),
      status: m.status.toLowerCase(),
      dudiNama: m.dudi.nama_perusahaan,
      magangId: m.id,
      tanggalMulai: m.tanggal_mulai,
      tanggalSelesai: m.tanggal_selesai
    }))

    // Format untuk Status Magang page (detail lengkap)
    const magangAktif = siswa.magang[0] // Magang terbaru

    const response = {
      success: true,
      // Data untuk DUDI list page
      magangStatuses,
      // Data untuk Status Magang page
      siswa: {
        nama: siswa.nama,
        nis: siswa.nis || "-",
        kelas: siswa.kelas || "-",
        jurusan: siswa.jurusan || "-"
      },
      magang: magangAktif ? {
        status: magangAktif.status,
        periode: {
          mulai: magangAktif.tanggal_mulai,
          selesai: magangAktif.tanggal_selesai
        },
        nilai_akhir: magangAktif.nilai_akhir ? magangAktif.nilai_akhir.toString() : null,
        perusahaan: {
          nama: magangAktif.dudi.nama_perusahaan,
          alamat: magangAktif.dudi.alamat || "-",
          telepon: magangAktif.dudi.telepon || "-",
          penanggung_jawab: magangAktif.dudi.penanggung_jawab || "-"
        },
        guru_pembimbing: magangAktif.guru ? {
          nama: magangAktif.guru.nama,
          nip: magangAktif.guru.nip || "-",
          telepon: magangAktif.guru.telepon || "-"
        } : null
      } : null
    }

    console.log('📤 [Magang Status API] Returning response with', magangStatuses.length, 'statuses')

    return NextResponse.json(response)
  } catch (error) {
    console.error("❌ [Magang Status API] Error:", error)
    return NextResponse.json(
      { 
        error: "Terjadi kesalahan server",
        message: error instanceof Error ? error.message : 'Unknown error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}