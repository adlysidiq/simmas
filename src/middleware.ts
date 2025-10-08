// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("accessToken")?.value;

  // Jika tidak ada token, redirect ke login
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("JWT_SECRET not configured");
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const secretKey = new TextEncoder().encode(secret);
    
    // Verify token dengan jose
    const { payload } = await jose.jwtVerify(token, secretKey);
    
    const decoded = payload as {
      role: string;
      id: string;
      email: string;
      name: string;
    };

    // Ambil pathname tanpa trailing slash
    const pathname = req.nextUrl.pathname.replace(/\/$/, "");

    // Aturan redirect berdasarkan role
    const roleRedirects: Record<string, Record<string, string>> = {
      admin: {
        "/apps/dashboard": "/apps/admin/dashboard",
        "/apps/pengguna": "/apps/admin/pengguna",
        "/apps/dudi": "/apps/admin/dudi",
        "/apps/pengaturan": "/apps/admin/pengaturan",
      },
      guru: {
        "/apps/dashboard": "/apps/guru/dashboard",
        "/apps/jurnal-harian": "/apps/guru/jurnal-harian",
        "/apps/magang": "/apps/guru/magang",
        "/apps/dudi": "/apps/guru/dudi",
      },
      siswa: {
        "/apps/dashboard": "/apps/siswa/dashboard",
        "/apps/jurnal-harian": "/apps/siswa/jurnal-harian",
        "/apps/dudi": "/apps/siswa/dudi",
        "/apps/magang": "/apps/siswa/magang",
        "/apps/profile": "/apps/siswa/profile",
      }
    };

    const pathRedirect = roleRedirects[decoded.role]?.[pathname];

    if (pathRedirect && pathRedirect !== pathname) {
      return NextResponse.redirect(new URL(pathRedirect, req.url));
    }

    return NextResponse.next();
  } catch (err) {
    console.log("JWT error:", err);
    // Hapus cookie yang tidak valid
    const response = NextResponse.redirect(new URL("/login", req.url));
    response.cookies.delete("accessToken");
    return response;
  }
}

// Middleware akan berjalan untuk semua path di /apps/*
export const config = {
  matcher: ["/apps/:path*"],
};