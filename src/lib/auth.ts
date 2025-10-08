// src/lib/auth.ts
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function getTokenFromCookies() {
  const cookieStore = await cookies(); // ini menghasilkan Map-like
  const token = cookieStore.get("token")?.value; 
  return token ?? null;
}

export function verifyToken<T = any>(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  try {
    return jwt.verify(token, secret) as T;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: number;
      name: string;
      role: string;
    };
    return decoded;
  } catch (err) {
    return null;
  }
}
