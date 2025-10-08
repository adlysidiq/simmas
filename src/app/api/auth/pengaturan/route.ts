// src/app/api/auth/pengaturan/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { existsSync } from "fs";

// GET - Ambil data pengaturan sekolah
export async function GET() {
  try {
    // Ambil record pertama (seharusnya cuma ada 1 record)
    const settings = await prisma.school_settings.findFirst();

    if (!settings) {
      // Jika belum ada, return data kosong dengan struktur yang benar
      return NextResponse.json({
        data: null,
        message: "Belum ada pengaturan sekolah. Silakan isi data terlebih dahulu."
      });
    }

    return NextResponse.json({
      data: {
        id: settings.id,
        logo: settings.logo_url,
        name: settings.nama_sekolah,
        address: settings.alamat,
        phone: settings.telepon,
        email: settings.email,
        website: settings.website,
        principal: settings.kepala_sekolah,
        npsn: settings.npsn,
        updatedAt: settings.updated_at
      }
    });
  } catch (error) {
    console.error("Error fetching school settings:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data pengaturan sekolah" },
      { status: 500 }
    );
  }
}

// POST/PUT - Create atau Update pengaturan sekolah
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const nama_sekolah = formData.get("nama_sekolah") as string;
    const alamat = formData.get("alamat") as string;
    const telepon = formData.get("telepon") as string | null;
    const email = formData.get("email") as string | null;
    const website = formData.get("website") as string | null;
    const kepala_sekolah = formData.get("kepala_sekolah") as string | null;
    const npsn = formData.get("npsn") as string;
    const logoFile = formData.get("logo") as File | null;

    // Validasi required fields
    if (!nama_sekolah || !alamat || !npsn) {
      return NextResponse.json(
        { error: "Nama sekolah, alamat, dan NPSN wajib diisi" },
        { status: 400 }
      );
    }

    // Validasi NPSN format (8 digit angka)
    if (!/^\d{8}$/.test(npsn)) {
      return NextResponse.json(
        { error: "NPSN harus berupa 8 digit angka" },
        { status: 400 }
      );
    }

    // Validasi email format jika diisi
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Format email tidak valid" },
        { status: 400 }
      );
    }

    let logo_url: string | null = null;

    // Handle upload logo jika ada
    if (logoFile && logoFile.size > 0) {
      // Validasi ukuran file (max 2MB)
      if (logoFile.size > 2 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Ukuran logo maksimal 2MB" },
          { status: 400 }
        );
      }

      // Validasi tipe file
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!validTypes.includes(logoFile.type)) {
        return NextResponse.json(
          { error: "Format logo harus JPG, PNG, atau WebP" },
          { status: 400 }
        );
      }

      // Buat folder jika belum ada
      const uploadDir = path.join(process.cwd(), "public/uploads/school");
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }

      // Generate nama file unik
      const timestamp = Date.now();
      const ext = path.extname(logoFile.name);
      const filename = `logo-${timestamp}${ext}`;
      const filepath = path.join(uploadDir, filename);

      // Convert file to buffer dan simpan
      const bytes = await logoFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filepath, buffer);

      logo_url = `/uploads/school/${filename}`;
    }

    // Cek apakah sudah ada settings
    const existingSettings = await prisma.school_settings.findFirst();

    let result;

    if (existingSettings) {
      // Cek apakah NPSN berubah dan sudah dipakai sekolah lain
      if (existingSettings.npsn !== npsn) {
        const npsnExists = await prisma.school_settings.findUnique({
          where: { npsn }
        });
        
        if (npsnExists) {
          return NextResponse.json(
            { error: "NPSN sudah terdaftar" },
            { status: 400 }
          );
        }
      }

      // Update existing
      result = await prisma.school_settings.update({
        where: { id: existingSettings.id },
        data: {
          ...(logo_url && { logo_url }), // Update logo hanya jika ada file baru
          nama_sekolah,
          alamat,
          telepon,
          email,
          website,
          kepala_sekolah,
          npsn,
        }
      });
    } else {
      // Create new
      // Cek NPSN sudah ada atau belum
      const npsnExists = await prisma.school_settings.findUnique({
        where: { npsn }
      });
      
      if (npsnExists) {
        return NextResponse.json(
          { error: "NPSN sudah terdaftar" },
          { status: 400 }
        );
      }

      result = await prisma.school_settings.create({
        data: {
          logo_url,
          nama_sekolah,
          alamat,
          telepon,
          email,
          website,
          kepala_sekolah,
          npsn,
        }
      });
    }

    return NextResponse.json({
      message: existingSettings 
        ? "Pengaturan sekolah berhasil diperbarui" 
        : "Pengaturan sekolah berhasil disimpan",
      data: {
        id: result.id,
        logo: result.logo_url,
        name: result.nama_sekolah,
        address: result.alamat,
        phone: result.telepon,
        email: result.email,
        website: result.website,
        principal: result.kepala_sekolah,
        npsn: result.npsn,
        updatedAt: result.updated_at
      }
    });

  } catch (error) {
    console.error("Error saving school settings:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan sekolah" },
      { status: 500 }
    );
  }
}