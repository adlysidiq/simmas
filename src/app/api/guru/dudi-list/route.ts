// app/api/guru/dudi-list/route.ts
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

    // 🔹 Ambil ID guru berdasarkan user_id
    const guru = await prisma.guru.findUnique({
      where: { user_id: userId },
      select: { id: true },
    });

    if (!guru) {
      return NextResponse.json(
        { error: "Guru tidak ditemukan" },
        { status: 404 }
      );
    }

    // 🔹 Ambil semua DUDI aktif yang memiliki magang dari guru ini
    const dudiList = await prisma.dudi.findMany({
      where: {
        status: "aktif",
        magang: {
          some: {
            guru_id: guru.id,
          },
        },
      },
      select: {
        id: true,
        nama_perusahaan: true,
        alamat: true,
        penanggung_jawab: true,
        kouta: true,
        _count: {
          select: {
            magang: {
              where: {
                status: "berlangsung",
              },
            },
          },
        },
      },
      orderBy: {
        nama_perusahaan: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: dudiList,
    });
  } catch (error) {
    console.error("Error fetching dudi:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
