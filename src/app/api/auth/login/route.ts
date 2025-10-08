// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";
import * as jose from "jose";

type Body = {
  email: string;
  password: string;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: "Email dan password wajib." },
        { status: 400 }
      );
    }

    const user = await prisma.users.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { ok: false, message: "Gagal login: email atau password salah." },
        { status: 401 }
      );
    }

    const verify = await argon2.verify(user.password, password);
    if (!verify) {
      return NextResponse.json(
        { ok: false, message: "Gagal login: email atau password salah." },
        { status: 401 }
      );
    }

    // buat payload dan token dengan jose
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return NextResponse.json(
        { ok: false, message: "Server belum dikonfigurasi (JWT_SECRET)." },
        { status: 500 }
      );
    }

    // Encode secret key
    const secretKey = new TextEncoder().encode(secret);
    
    // Buat token dengan jose
    const token = await new jose.SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('8h')
      .setIssuedAt()
      .setSubject(user.id.toString())
      .sign(secretKey);

    // siapkan response dan set httpOnly cookie
    const res = NextResponse.json({
      ok: true,
      message: "Login berhasil",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    
    res.cookies.set({
      name: "accessToken",
      value: token,
      httpOnly: true,
      maxAge: 8 * 60 * 60, // 8 jam
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { ok: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}