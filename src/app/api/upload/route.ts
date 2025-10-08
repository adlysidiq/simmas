// FILE: /app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "File tidak ditemukan" },
        { status: 400 }
      );
    }

    // Validasi tipe file
    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Tipe file harus JPG, PNG, atau PDF" },
        { status: 400 }
      );
    }

    // Validasi ukuran file (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 5MB" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Buat folder jika belum ada
    const uploadDir = join(process.cwd(), "public", "uploads", "logbook");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Gunakan nama asli file dengan timestamp untuk hindari duplicate
    const timestamp = Date.now();
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_"); // Sanitize filename
    const filename = `${timestamp}-${originalName}`;
    const filepath = join(uploadDir, filename);

    // Simpan file
    await writeFile(filepath, buffer);

    // Path yang disimpan ke database (relatif dari public)
    const publicPath = `/uploads/logbook/${filename}`;

    return NextResponse.json({
      success: true,
      url: publicPath,
      filename: originalName,
    });
  } catch (error: any) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Gagal mengupload file: " + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus file dari storage
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get("path");

    if (!filePath) {
      return NextResponse.json(
        { error: "Path file tidak ditemukan" },
        { status: 400 }
      );
    }

    // Hapus file
    const { unlink } = await import("fs/promises");
    const fullPath = join(process.cwd(), "public", filePath);
    
    if (existsSync(fullPath)) {
      await unlink(fullPath);
    }

    return NextResponse.json({
      success: true,
      message: "File berhasil dihapus",
    });
  } catch (error: any) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Gagal menghapus file: " + error.message },
      { status: 500 }
    );
  }
}