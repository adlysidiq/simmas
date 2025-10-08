// src/app/api/dudi/route.ts
import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";

// src/app/api/auth/dudi/route.ts - Method POST (Update bagian ini saja)

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      nama_perusahaan,
      alamat,
      telepon,
      email,
      penanggung_jawab,
      status,
      kouta,
      kategori,
      tentang_perusahaan,
      guru_pembimbing, // Tambahan field baru
    } = body;

    // Validasi required fields
    if (!nama_perusahaan || !telepon || !email) {
      return NextResponse.json(
        { error: "Nama perusahaan, telepon, dan email wajib diisi" },
        { status: 400 }
      );
    }

    // Validasi guru_pembimbing
    if (!guru_pembimbing) {
      return NextResponse.json(
        { error: "Guru pembimbing wajib dipilih" },
        { status: 400 }
      );
    }

    // Cek apakah guru exists
    const existingGuru = await prisma.guru.findUnique({
      where: { id: parseInt(guru_pembimbing) },
    });

    if (!existingGuru) {
      return NextResponse.json(
        { error: "Guru pembimbing tidak ditemukan" },
        { status: 400 }
      );
    }

    // Cek apakah email sudah digunakan di users
    const existingUser = await prisma.users.findUnique({
      where: { email: email.trim() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email sudah digunakan" },
        { status: 400 }
      );
    }

    // Cek apakah DUDI dengan nama yang sama sudah ada
    const existingDudi = await prisma.dudi.findFirst({
      where: {
        nama_perusahaan: nama_perusahaan.trim(),
      },
    });

    if (existingDudi) {
      return NextResponse.json(
        { error: "DUDI dengan nama tersebut sudah terdaftar" },
        { status: 400 }
      );
    }

    // Generate password default
    const defaultPassword = "password123";
    const hashedPassword = await argon2.hash(defaultPassword);

    // Buat user dan DUDI dalam transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.users.create({
        data: {
          name: nama_perusahaan.trim(),
          email: email.trim(),
          password: hashedPassword,
          role: "dudi",
        },
      });

      const dudi = await tx.dudi.create({
        data: {
          user_id: user.id,
          nama_perusahaan: nama_perusahaan.trim(),
          alamat: alamat?.trim() || null,
          telepon: telepon.trim(),
          email: email?.trim() || null,
          penanggung_jawab: penanggung_jawab?.trim() || null,
          status: status || "aktif",
          kouta: kouta || 10,
          kategori: kategori?.trim() || null,
          tentang_perusahaan: tentang_perusahaan?.trim() || null,
          guru_pembimbing: parseInt(guru_pembimbing),
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });

      return dudi;
    });

    return NextResponse.json(
      {
        message: "DUDI berhasil ditambahkan",
        success: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating DUDI:", error);
    return NextResponse.json(
      {
        error: "Terjadi kesalahan internal server",
        success: false,
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "6", 6);
  const search = searchParams.get("search") || "";
  
  try {

    const where: any = {};
    
    if (search) {
      where.OR = [
        { nama_perusahaan: { contains: search} },
        { alamat: { contains: search} },
        { penanggung_jawab: { contains: search} },
      ];
    }

    // Get counts
    const total = await prisma.dudi.count({ where });
    const totalDudi = await prisma.dudi.count();
    const totalDudiAktif = await prisma.dudi.count({
      where: { status: "aktif" },
    });
    const totalDudiMati = await prisma.dudi.count({
      where: { status: "nonaktif" },
    });

    // Hitung total siswa magang aktif
    const siswaMagang = await prisma.magang.count({
      where: { status: "berlangsung" },
    });

    // Get paginated data - Include guru_pembimbing
    const daftarDudi = await prisma.dudi.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: { 
            magang: {
              where: {
                status: {
                  in: ["pending", "diterima", "berlangsung"]
                }
              }
            }
          },
        },
      },
      orderBy: {
        nama_perusahaan: "asc",
      },
    });

    const transformedData = daftarDudi.map((dudi) => ({
      id: dudi.id.toString(),
      nama: dudi.nama_perusahaan,
      alamat: dudi.alamat || "",
      telepon: dudi.telepon || "",
      email: dudi.user?.email || dudi.email || "",
      penanggungJawab: dudi.penanggung_jawab || "",
      status: dudi.status === "aktif" ? "Aktif" : 
              dudi.status === "nonaktif" ? "Tidak Aktif" : "Pending",
      user_id: dudi.user_id,
      tentang_perusahaan: dudi.tentang_perusahaan || "",
      kategori: dudi.kategori || "Digital Marketing",
      koutaMagang: dudi.kouta || 10,
      guru_pembimbing: dudi.guru_pembimbing,
      _count: {
        magang: dudi._count.magang,
      },
    }));

    // Response structure
    const response = {
      daftarDudi: transformedData,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      totalDudi,
      totalDudiAktif,
      totalDudiMati,
      siswaMagang,
    };

    return NextResponse.json(response);

  } catch (error: any) {
    console.error("❌ Error fetching DUDI data:", error);
    console.error("Error details:", error.message);
    
    return NextResponse.json({
      daftarDudi: [],
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
      totalDudi: 0,
      totalDudiAktif: 0,
      totalDudiMati: 0,
      siswaMagang: 0,
    });
  }
}