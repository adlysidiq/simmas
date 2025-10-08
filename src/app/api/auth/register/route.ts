// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, nis, kelas, jurusan, alamat, telepon } = body;

    // Validasi input wajib
    if (!name || !email || !password) {
      return NextResponse.json(
        { ok: false, message: "Nama, email, dan password wajib diisi" },
        { status: 400 }
      );
    }

    // Validasi panjang password
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, message: "Password minimal 6 karakter" },
        { status: 400 }
      );
    }

    // Cek apakah email sudah terdaftar
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { ok: false, message: "Email sudah terdaftar" },
        { status: 400 }
      );
    }

    // Cek apakah NIS sudah terdaftar (jika diisi)
    if (nis) {
      const existingNis = await prisma.siswa.findUnique({
        where: { nis },
      });

      if (existingNis) {
        return NextResponse.json(
          { ok: false, message: "NIS sudah terdaftar" },
          { status: 400 }
        );
      }
    }

    // Hash password dengan argon2
    const hashedPassword = await argon2.hash(password, {
      type: argon2.argon2id, // Menggunakan argon2id (recommended)
      memoryCost: 2 ** 16, // 64MB
      timeCost: 3, // Iterasi
      parallelism: 1, // Threads
    });

    // Buat user dan siswa dalam satu transaksi
    const result = await prisma.$transaction(async (tx) => {
      // 1. Insert ke tabel users
      const newUser = await tx.users.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: "siswa", // Default role siswa
        },
      });

      // 2. Insert ke tabel siswa dengan relasi ke user
      const newSiswa = await tx.siswa.create({
        data: {
          user_id: newUser.id,
          nama: name, // Pakai nama yang sama dari users
          nis: nis || null,
          kelas: kelas || null,
          jurusan: jurusan || null,
          alamat: alamat || null,
          telepon: telepon || null,
        },
      });

      return { user: newUser, siswa: newSiswa };
    });

    return NextResponse.json(
      {
        ok: true,
        message: "Registrasi berhasil",
        data: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error registrasi:", error);
    return NextResponse.json(
      { ok: false, message: "Terjadi kesalahan server" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}