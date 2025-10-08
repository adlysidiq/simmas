// src/app/api/dudi/[id]/daftar/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as jose from "jose";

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

    // Cek role user
    if (decoded.role !== "siswa") {
      return NextResponse.json(
        { error: "Hanya siswa yang dapat mendaftar magang" },
        { status: 403 }
      );
    }

    const userId = parseInt(decoded.id as string);
    const { id: dudiId } = await params;

    // Validasi DUDI ID
    const dudiIdNum = parseInt(dudiId);
    if (isNaN(dudiIdNum)) {
      return NextResponse.json(
        { error: "ID DUDI tidak valid" },
        { status: 400 }
      );
    }

    // Cari data siswa berdasarkan user_id
    const userWithSiswa = await prisma.users.findUnique({
      where: { 
        id: userId,
        role: "siswa" 
      },
      include: {
        siswa: {
          include: {
            magang: {
              where: {
                status: {
                  in: ["pending", "diterima", "berlangsung"]
                }
              }
            }
          } 
        }
      }
    });

    if (!userWithSiswa || !userWithSiswa.siswa) {
      return NextResponse.json(
        { error: "Data siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    const siswa = userWithSiswa.siswa;

    // ✅ VALIDASI BARU: Cek apakah siswa sudah selesai magang dan sudah dinilai
    const magangSelesaiDenganNilai = await prisma.magang.findFirst({
      where: {
        siswa_id: siswa.id,
        status: "selesai",
        nilai_akhir: {
          not: null,
        },
      },
    });

    if (magangSelesaiDenganNilai) {
      return NextResponse.json(
        { 
          error: "Anda telah menyelesaikan program magang dan tidak dapat mendaftar lagi. Hubungi admin jika ada keperluan khusus.",
          completed: true 
        },
        { status: 400 }
      );
    }

    // Validasi 1: Cek apakah siswa sudah memiliki magang aktif/pending
    if (siswa.magang.length > 0) {
      const magangAktif = siswa.magang.find(m => 
        m.status === "diterima" || m.status === "berlangsung"
      );
      
      if (magangAktif) {
        return NextResponse.json(
          { error: "Anda sudah memiliki magang yang aktif" },
          { status: 400 }
        );
      }

      const magangPending = siswa.magang.find(m => m.status === "pending");
      if (magangPending) {
        return NextResponse.json(
          { error: "Anda sudah memiliki pendaftaran magang yang sedang diproses" },
          { status: 400 }
        );
      }
    }

    // Cek DUDI exists dan status
    const dudi = await prisma.dudi.findUnique({
      where: { id: dudiIdNum },
      include: {
        _count: {
          select: {
            magang: {
              where: {
                status: {
                  in: ["diterima", "berlangsung"]
                }
              }
            }
          }
        }
      }
    });

    if (!dudi) {
      return NextResponse.json(
        { error: "DUDI tidak ditemukan" },
        { status: 404 }
      );
    }

    if (dudi.status !== "aktif") {
      return NextResponse.json(
        { error: "DUDI tidak aktif menerima pendaftaran" },
        { status: 400 }
      );
    }

    // ✅ VALIDASI BARU: Cek apakah DUDI memiliki guru pembimbing
    if (!dudi.guru_pembimbing) {
      return NextResponse.json(
        { error: "DUDI ini belum memiliki guru pembimbing. Silakan hubungi admin." },
        { status: 400 }
      );
    }

    // ✅ Verifikasi guru pembimbing masih ada di database
    const guruPembimbing = await prisma.guru.findUnique({
      where: { id: dudi.guru_pembimbing },
      select: { id: true, nama: true }
    });

    if (!guruPembimbing) {
      return NextResponse.json(
        { error: "Data guru pembimbing tidak ditemukan. Silakan hubungi admin." },
        { status: 400 }
      );
    }

    // Validasi 2: Cek kuota DUDI
    const kuotaTerisi = dudi._count.magang;
    const kuotaTotal = dudi.kouta || 0;

    if (kuotaTerisi >= kuotaTotal) {
      return NextResponse.json(
        { error: "Kuota magang di DUDI ini sudah penuh" },
        { status: 400 }
      );
    }

    // Cek apakah siswa sudah mendaftar ke DUDI ini sebelumnya
    const existingMagang = await prisma.magang.findFirst({
      where: {
        siswa_id: siswa.id,
        dudi_id: dudiIdNum,
        status: {
          in: ["pending", "diterima", "berlangsung"]
        }
      }
    });

    if (existingMagang) {
      return NextResponse.json(
        { error: "Anda sudah mendaftar ke DUDI ini" },
        { status: 400 }
      );
    }

    // Tentukan tanggal magang (default: 3 bulan dari sekarang)
    const tanggalMulai = new Date();
    const tanggalSelesai = new Date();
    tanggalSelesai.setMonth(tanggalSelesai.getMonth() + 3);

    // ✅ Buat pendaftaran magang DENGAN guru pembimbing otomatis dari DUDI
    const magang = await prisma.magang.create({
      data: {
        siswa_id: siswa.id,
        dudi_id: dudiIdNum,
        guru_id: dudi.guru_pembimbing, // ✅ Ambil dari DUDI
        status: "pending",
        tanggal_mulai: tanggalMulai,
        tanggal_selesai: tanggalSelesai,
      },
      include: {
        dudi: {
          select: {
            nama_perusahaan: true,
            alamat: true,
          }
        },
        siswa: {
          select: {
            nama: true,
            nis: true,
            kelas: true,
            jurusan: true,
          }
        },
        guru: {
          select: {
            nama: true,
            nip: true,
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: `Pendaftaran magang berhasil dikirim. Menunggu persetujuan dari guru ${guruPembimbing.nama}.`,
      data: {
        id: magang.id,
        status: magang.status,
        tanggal_daftar: magang.created_at,
        dudi: magang.dudi.nama_perusahaan,
        siswa: magang.siswa.nama,
        guru_pembimbing: magang.guru?.nama || "Tidak ada",
        tanggal_mulai: magang.tanggal_mulai,
        tanggal_selesai: magang.tanggal_selesai,
      }
    });

  } catch (error) {
    console.error("Error dalam pendaftaran magang:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}