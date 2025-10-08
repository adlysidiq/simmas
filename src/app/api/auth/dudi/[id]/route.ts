// src/app/api/dudi/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// src/app/api/auth/dudi/[id]/route.ts - Method PUT (Update bagian ini saja)

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params;
    const body = await request.json();

    const {
      nama_perusahaan,
      alamat,
      telepon,
      email,
      penanggung_jawab,
      status,
      tentang_perusahaan,
      kategori,
      kouta,
      guru_pembimbing, // Tambahan field baru
    } = body;

    // Validasi required fields
    if (!nama_perusahaan || !telepon || !email) {
      return NextResponse.json(
        { error: "Nama perusahaan, telepon, dan email wajib diisi" },
        { status: 400 }
      );
    }

    // Validasi guru_pembimbing
    if (!guru_pembimbing) {
      return NextResponse.json(
        { error: "Guru pembimbing wajib dipilih" },
        { status: 400 }
      );
    }

    // Convert id to number
    const id = parseInt(paramId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Cek apakah guru exists
    const existingGuru = await prisma.guru.findUnique({
      where: { id: parseInt(guru_pembimbing) },
    });

    if (!existingGuru) {
      return NextResponse.json(
        { error: "Guru pembimbing tidak ditemukan" },
        { status: 400 }
      );
    }

    // Cek apakah DUDI exists
    const existingDudi = await prisma.dudi.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });

    if (!existingDudi) {
      return NextResponse.json(
        { error: "DUDI tidak ditemukan" },
        { status: 404 }
      );
    }

    // Cek apakah email sudah digunakan oleh user lain
    if (email !== existingDudi.user?.email) {
      const existingUser = await prisma.users.findUnique({
        where: { email: email.trim() },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: "Email sudah digunakan" },
          { status: 400 }
        );
      }
    }

    // Cek apakah nama perusahaan sudah digunakan oleh DUDI lain
    const duplicateDudi = await prisma.dudi.findFirst({
      where: {
        nama_perusahaan: nama_perusahaan.trim(),
        NOT: { id },
      },
    });

    if (duplicateDudi) {
      return NextResponse.json(
        { error: "DUDI dengan nama tersebut sudah terdaftar" },
        { status: 400 }
      );
    }

    // Validasi status sesuai enum
    let statusValue: "aktif" | "nonaktif" | "pending";
    if (status === "aktif" || status === "nonaktif" || status === "pending") {
      statusValue = status;
    } else {
      statusValue = "aktif";
    }

    // Update DUDI dan User dalam transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update user jika user_id ada
      if (existingDudi.user_id) {
        await tx.users.update({
          where: { id: existingDudi.user_id },
          data: {
            name: nama_perusahaan.trim(),
            email: email.trim(),
          },
        });
      }

      // Update DUDI dengan guru_pembimbing
      const updatedDudi = await tx.dudi.update({
        where: { id },
        data: {
          nama_perusahaan: nama_perusahaan.trim(),
          alamat: alamat?.trim() || null,
          telepon: telepon.trim(),
          email: email?.trim() || null,
          penanggung_jawab: penanggung_jawab?.trim() || null,
          tentang_perusahaan: tentang_perusahaan?.trim() || "",
          kategori: kategori?.trim() || "",
          kouta: kouta ? parseInt(kouta, 10) : null,
          status: statusValue,
          guru_pembimbing: parseInt(guru_pembimbing), // Update guru_pembimbing
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });

      return updatedDudi;
    });

    return NextResponse.json({
      message: "DUDI berhasil diupdate",
      data: result,
    });
  } catch (error) {
    console.error("Error updating DUDI:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}

// DELETE - Delete DUDI
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // Tambahkan Promise
) {
  try {
    const { id: paramId } = await params; // Await params

    // Convert id to number
    const id = parseInt(paramId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Cek apakah DUDI exists
    const existingDudi = await prisma.dudi.findUnique({
      where: { id },
      include: {
        user: true,
        _count: {
          select: { magang: true },
        },
      },
    });

    if (!existingDudi) {
      return NextResponse.json(
        { error: "DUDI tidak ditemukan" },
        { status: 404 }
      );
    }

    // Cek apakah DUDI memiliki relasi magang
    if (existingDudi._count.magang > 0) {
      return NextResponse.json(
        {
          error: "Tidak dapat menghapus DUDI yang masih memiliki siswa magang",
        },
        { status: 400 }
      );
    }

    // Delete DUDI dan User dalam transaction
    await prisma.$transaction(async (tx) => {
      // Hapus DUDI terlebih dahulu
      await tx.dudi.delete({
        where: { id },
      });

      // Hapus user jika ada
      if (existingDudi.user_id) {
        await tx.users.delete({
          where: { id: existingDudi.user_id },
        });
      }
    });

    return NextResponse.json({ message: "DUDI berhasil dihapus" });
  } catch (error) {
    console.error("Error deleting DUDI:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}

// GET - Get single DUDI
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // Tambahkan Promise
) {
  try {
    const { id: paramId } = await params; // Await params

    const id = parseInt(paramId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const dudi = await prisma.dudi.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: { magang: true },
        },
      },
    });

    if (!dudi) {
      return NextResponse.json(
        { error: "DUDI tidak ditemukan" },
        { status: 404 }
      );
    }

    // Transform data
    const transformedData = {
      id: dudi.id.toString(),
      nama: dudi.nama_perusahaan,
      alamat: dudi.alamat || "",
      telepon: dudi.telepon || "",
      email: dudi.user?.email || dudi.email || "",
      penanggungJawab: dudi.penanggung_jawab || "",
      tentang_perusahaan: dudi.tentang_perusahaan || "",
      kategori: dudi.kategori || "",
      kouta: dudi.kouta || "",
      status: dudi.status,
      user_id: dudi.user_id,
      _count: {
        magang: dudi._count.magang,
      },
    };

    return NextResponse.json({ data: transformedData });
  } catch (error) {
    console.error("Error fetching DUDI:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}
