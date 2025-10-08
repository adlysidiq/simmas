// src/app/api/admin/users/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ ok: false, message: "Semua field wajib diisi." }, { status: 400 });
    }

    const hashed = await argon2.hash(password);

    const user = await prisma.users.create({
      data: {
        name,
        email,
        password: hashed,
        role,
      },
    });

    return NextResponse.json({
      ok: true,
      message: "User berhasil ditambahkan",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err: any) {
    console.error("Tambah user error:", err);
    return NextResponse.json({ ok: false, message: "Gagal menambahkan user" }, { status: 500 });
  }
}
