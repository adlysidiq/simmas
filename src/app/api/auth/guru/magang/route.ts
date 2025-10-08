// app/api/guru/magang/route.ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as jose from "jose"

// GET - Ambil semua data magang
export async function GET(request: NextRequest) {
  try {


    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const search =  searchParams.get("search") || ""
    const statusFilter = searchParams.get("status") || ""

    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {
      OR: search ? [
        { siswa: { nama: { contains: search } } },
        { siswa: { nis: { contains: search } } },
        { dudi: { nama_perusahaan: { contains: search } } },
        { guru: { nama: { contains: search } } },
      ] : undefined
    }

    if (statusFilter) {
      where.status = statusFilter.toLowerCase()
    }

    // Get total count
    const total = await prisma.magang.count({ where })

    // Fetch magang data
    const magangList = await prisma.magang.findMany({
      where,
      skip,
      take: limit,
      include: {
        siswa: {
          select: {
            id: true,
            nama: true,
            nis: true,
            kelas: true,
            jurusan: true,
          }
        },
        guru: {
          select: {
            id: true,
            nama: true,
            nip: true,
          }
        },
        dudi: {
          select: {
            id: true,
            nama_perusahaan: true,
            alamat: true,
            penanggung_jawab: true,
          }
        }
      },
      orderBy: {
        created_at: "desc"
      }
    })

    // Get stats
    const stats = await prisma.magang.groupBy({
      by: ['status'],
      _count: true
    })

    const totalSiswa = await prisma.magang.count()
    const aktif = stats.find(s => s.status === 'berlangsung')?._count || 0
    const selesai = stats.find(s => s.status === 'selesai')?._count || 0
    const pending = stats.find(s => s.status === 'pending')?._count || 0

    return NextResponse.json({
      success: true,
      data: magangList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        totalSiswa,
        aktif,
        selesai,
        pending
      }
    })

  } catch (error) {
    console.error("Error fetching magang:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}

// POST - Tambah data magang baru
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get token dari cookie
    const token = request.cookies.get("accessToken")?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized - Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }

    // Verify token dengan jose
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: "Server belum dikonfigurasi (JWT_SECRET)." },
        { status: 500 }
      );
    }

    const secretKey = new TextEncoder().encode(secret);
    
    let decoded;
    try {
      const { payload } = await jose.jwtVerify(token, secretKey);
      decoded = payload;
    } catch (error) {
      return NextResponse.json(
        { error: "Token tidak valid" },
        { status: 401 }
      );
    }

    if (decoded.role !== "guru") {
      return NextResponse.json(
        { error: "Hanya guru yang dapat menambah data magang" },
        { status: 403 }
      )
    }

    const userId = parseInt(decoded.id as string)

    // Cari guru berdasarkan user_id
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId },
      select: { id: true }
    })

    if (!guru) {
      return NextResponse.json(
        { error: "Data guru tidak ditemukan" },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { siswa_id, dudi_id, tanggal_mulai, tanggal_selesai, status } = body

    // Validasi
    if (!siswa_id || !dudi_id || !tanggal_mulai || !tanggal_selesai) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 }
      )
    }

    // Cek apakah siswa sudah punya magang aktif
    const existingMagang = await prisma.magang.findFirst({
      where: {
        siswa_id: parseInt(siswa_id),
        status: {
          in: ['pending', 'berlangsung']
        }
      }
    })

    if (existingMagang) {
      return NextResponse.json(
        { error: "Siswa sudah memiliki magang aktif atau pending" },
        { status: 400 }
      )
    }

    // Buat data magang baru
    const magang = await prisma.magang.create({
      data: {
        siswa_id: parseInt(siswa_id),
        dudi_id: parseInt(dudi_id),
        guru_id: guru.id,
        tanggal_mulai: new Date(tanggal_mulai),
        tanggal_selesai: new Date(tanggal_selesai),
        status: status || 'berlangsung',
      },
      include: {
        siswa: true,
        dudi: true,
        guru: true
      }
    })

    return NextResponse.json({
      success: true,
      message: "Data magang berhasil ditambahkan",
      data: magang
    })

  } catch (error) {
    console.error("Error creating magang:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}