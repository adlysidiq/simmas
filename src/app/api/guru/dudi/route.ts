// src/app/api/guru/dudi/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as jose from "jose";

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not configured");
  const secretKey = new TextEncoder().encode(secret);
  const { payload } = await jose.jwtVerify(token, secretKey);
  return payload;
}

export async function GET(request: NextRequest) {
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
        { error: "Hanya guru yang dapat mengakses" },
        { status: 403 }
      );
    }

    const userId = parseInt(decoded.id as string);

    const guru = await prisma.guru.findUnique({
      where: { user_id: userId },
      select: { id: true, nama: true },
    });

    if (!guru) {
      return NextResponse.json(
        { error: "Data guru tidak ditemukan" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "5", 10);
    const search = searchParams.get("search") || "";

    const where: any = {
      guru_pembimbing: guru.id,
    };

    if (search) {
      where.OR = [
        { nama_perusahaan: { contains: search } },
        { alamat: { contains: search } },
        { penanggung_jawab: { contains: search } },
      ];
    }

    const total = await prisma.dudi.count({ where });
    
    const totalDudiBimbingan = await prisma.dudi.count({
      where: { guru_pembimbing: guru.id },
    });

    const totalDudiAktif = await prisma.dudi.count({
      where: { 
        guru_pembimbing: guru.id,
        status: "aktif" 
      },
    });

    const totalDudiMati = await prisma.dudi.count({
      where: { 
        guru_pembimbing: guru.id,
        status: "nonaktif" 
      },
    });

    const siswaMagang = await prisma.magang.count({
      where: {
        status: "berlangsung",
        dudi: {
          guru_pembimbing: guru.id,
        },
      },
    });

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
                  in: ["pending", "diterima", "berlangsung"],
                },
              },
            },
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
      status:
        dudi.status === "aktif"
          ? "Aktif"
          : dudi.status === "nonaktif"
          ? "Tidak Aktif"
          : "Pending",
      user_id: dudi.user_id,
      tentang_perusahaan: dudi.tentang_perusahaan || "",
      kategori: dudi.kategori || "",
      koutaMagang: dudi.kouta || 10,
      siswaTerisi: dudi._count.magang, // Jumlah siswa yang sedang magang
      sisaKuota: (dudi.kouta || 10) - dudi._count.magang, // Sisa kuota
      _count: {
        magang: dudi._count.magang,
      },
    }));

    // 9. Hitung rata-rata siswa per DUDI
    const totalSiswaDiSemuaDudi = transformedData.reduce(
      (sum, dudi) => sum + dudi.siswaTerisi,
      0
    );
    const rataRataSiswaPerDudi =
      transformedData.length > 0
        ? Math.round((totalSiswaDiSemuaDudi / transformedData.length) * 10) / 10
        : 0;

    // 10. Data per DUDI untuk chart/statistik
    const dataPerDudi = transformedData.map((dudi) => ({
      dudi: dudi.nama,
      jumlah_siswa: dudi.siswaTerisi,
      kuota: dudi.koutaMagang,
      sisa_kuota: dudi.sisaKuota,
      persentase_terisi: Math.round((dudi.siswaTerisi / dudi.koutaMagang) * 100),
    }));

    // 11. Response structure
    const response = {
      success: true,
      guru: {
        id: guru.id,
        nama: guru.nama,
      },
      daftarDudi: transformedData,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      totalDudi: totalDudiBimbingan,
      totalDudiAktif,
      totalDudiMati,
      siswaMagang,
      rataRataSiswaPerDudi, 
      dataPerDudi, 
    };


    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Error fetching Guru DUDI data:", error);
    console.error("Error details:", error.message);

    return NextResponse.json(
      {
        success: false,
        error: "Terjadi kesalahan server",
        daftarDudi: [],
        page: 1,
        limit: 5,
        total: 0,
        totalPages: 1,
        totalDudi: 0,
        totalDudiAktif: 0,
        totalDudiMati: 0,
        siswaMagang: 0,
        rataRataSiswaPerDudi: 0,
        dataPerDudi: [],
      },
      { status: 500 }
    );
  }
}