import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ message: "Logged out successfully" });

  // Hapus cookie accessToken
  response.cookies.set("accessToken", "", {
    httpOnly: true,
    secure: true,
    expires: new Date(0), // langsung expired
    path: "/",
  });

  return response;
}
