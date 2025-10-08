// app/api/guru/magang/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as jose from "jose";

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET not configured");
  }
  const secretKey = new TextEncoder().encode(secret);
  const { payload } = await jose.jwtVerify(token, secretKey);
  return payload;
}

export async function GET(request: NextRequest) {
  try {
    // 🔹 Ambil token dari cookie atau header Authorization
    let token = request.cookies.get("accessToken")?.value;
    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔹 Verifikasi token JWT
    let decoded;
    try {
      decoded = await verifyToken(token);
    } catch {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 401 });
    }

    // 🔹 Pastikan role adalah guru
    if (decoded.role !== "guru") {
      return NextResponse.json(
        { error: "Hanya guru yang dapat mengakses endpoint ini" },
        { status: 403 }
      );
    }

    const userId = parseInt(decoded.id as string);

    // 🔹 Ambil ID guru berdasarkan user_id
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId },
      select: { id: true },
    });

    if (!guru) {
      return NextResponse.json(
        { error: "Data guru tidak ditemukan" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const statusFilter = searchParams.get("status") || "";

    const skip = (page - 1) * limit;

    const whereConditions: any = {
      OR: [
        { guru_id: guru.id }
      ]
    };
    const andConditions: any[] = [];

    if (search) {
      andConditions.push({
        OR: [
          { siswa: { nama: { contains: search, mode: "insensitive" } } },
          { siswa: { nis: { contains: search, mode: "insensitive" } } },
          {
            dudi: {
              nama_perusahaan: { contains: search, mode: "insensitive" },
            },
          },
          { guru: { nama: { contains: search, mode: "insensitive" } } },
        ],
      });
    }

    if (statusFilter) {
      andConditions.push({
        status: statusFilter.toLowerCase()
      });
    }

    const where = andConditions.length > 0 
      ? { AND: [whereConditions, ...andConditions] }
      : whereConditions;

    const total = await prisma.magang.count({ where });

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
          },
        },
        guru: {
          select: {
            id: true,
            nama: true,
            nip: true,
          },
        },
        dudi: {
          select: {
            id: true,
            nama_perusahaan: true,
            alamat: true,
            penanggung_jawab: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    const stats = await prisma.magang.groupBy({
      by: ["status"],
      _count: true,
      where: {
        OR: [
          { guru_id: guru.id },
          { guru_id: null }
        ]
      },
    });

    const totalSiswa = await prisma.magang.count({
      where: {
        OR: [
          { guru_id: guru.id },
          { guru_id: null }
        ]
      },
    });
    
    const aktif = stats.find((s) => s.status === "berlangsung")?._count || 0;
    const selesai = stats.find((s) => s.status === "selesai")?._count || 0;
    const pending = stats.find((s) => s.status === "pending")?._count || 0;

    // 🔹 Return response lengkap
    return NextResponse.json({
      success: true,
      data: magangList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        totalSiswa,
        aktif,
        selesai,
        pending,
      },
    });
  } catch (error) {
    console.error("Error fetching magang:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = await verifyToken(token);
    } catch (error) {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 401 });
    }

    if (decoded.role !== "guru") {
      return NextResponse.json(
        { error: "Hanya guru yang dapat menambah data magang" },
        { status: 403 }
      );
    }

    const userId = parseInt(decoded.id as string);

    const guru = await prisma.guru.findUnique({
      where: { user_id: userId },
      select: { id: true },
    });

    if (!guru) {
      return NextResponse.json(
        { error: "Data guru tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { siswa_id, dudi_id, tanggal_mulai, tanggal_selesai, status } = body;

    if (!siswa_id || !dudi_id || !tanggal_mulai || !tanggal_selesai) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 }
      );
    }

    const existingMagang = await prisma.magang.findFirst({
      where: {
        siswa_id: parseInt(siswa_id),
        status: {
          in: ["pending", "berlangsung"],
        },
      },
    });

    if (existingMagang) {
      return NextResponse.json(
        { error: "Siswa sudah memiliki magang aktif atau pending" },
        { status: 400 }
      );
    }

    const magang = await prisma.magang.create({
      data: {
        siswa_id: parseInt(siswa_id),
        dudi_id: parseInt(dudi_id),
        guru_id: guru.id,
        tanggal_mulai: new Date(tanggal_mulai),
        tanggal_selesai: new Date(tanggal_selesai),
        status: status || "berlangsung",
      },
      include: {
        siswa: true,
        dudi: true,
        guru: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Data magang berhasil ditambahkan",
      data: magang,
    });
  } catch (error) {
    console.error("Error creating magang:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}