import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const kategori = await prisma.kategori.findMany({
      select: {
        id: true,
        nama: true
      }
    });

    return NextResponse.json(
      kategori
    );
  } catch (error) {
    console.error("Error fetching kategori:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data kategori" },
      { status: 500 }
    );
  }
}
