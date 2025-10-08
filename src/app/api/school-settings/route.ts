// src/app/api/school-settings/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Ambil data sekolah pertama (atau yang sedang aktif)
    const schoolSettings = await prisma.school_settings.findFirst({
      select: {
        logo_url: true,
        nama_sekolah: true,
        alamat: true,
        telepon: true,
        email: true,
        website: true,
        kepala_sekolah: true,
        npsn: true,
      },
    });

    if (!schoolSettings) {
      return NextResponse.json(
        {
          ok: true,
          data: {
            logo_url: null,
            nama_sekolah: "SIMMAS",
            alamat: "",
            telepon: "",
            email: "",
            website: "",
            kepala_sekolah: "",
            npsn: "",
          },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: schoolSettings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching school settings:", error);
    return NextResponse.json(
      { ok: false, message: "Terjadi kesalahan server" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}