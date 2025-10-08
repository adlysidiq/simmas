import { NextResponse } from "next/server";
import * as jose from "jose";

const SECRET = process.env.JWT_SECRET || "supersecret"; // pakai ENV di production

export async function GET(req: Request) {
  try {
    // Ambil cookie (access token)
    const cookieHeader = req.headers.get("cookie") || "";
    const token = cookieHeader
      .split("; ")
      .find((row) => row.startsWith("accessToken="))
      ?.split("=")[1];

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Verifikasi token dengan jose
    const secretKey = new TextEncoder().encode(SECRET);
    const { payload } = await jose.jwtVerify(token, secretKey);

    const decoded = payload as {
      id: string;
      name: string;
      role: string;
      email: string;
    };

    return NextResponse.json({
      id: decoded.id,
      name: decoded.name,
      role: decoded.role,
      email: decoded.email,
    });
  } catch (err) {
    console.error("Token verification error:", err);
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }
}