// src/app/api/guru/dropdown/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const guruList = await prisma.guru.findMany({
      select: {
        id: true,
        nama: true,
        nip: true,
      },
      orderBy: {
        nama: "asc",
      },
    });

    return NextResponse.json({
      ok: true,
      data: guruList,
    });
  } catch (error) {
    console.error("Error fetching guru list:", error);
    return NextResponse.json(
      { ok: false, message: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}