import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "5");
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";

    // 🔹 Filter dasar — hanya tampilkan role admin, siswa, dan guru
    const where: any = {
      role: {
        in: ["admin", "siswa", "guru"], // exclude dudi
      },
    };

    // 🔹 Tambahkan pencarian (jika ada)
    if (search) {
      where.OR = [
        { name: { contains: search}},
        { email: { contains: search}},
      ];
    }

    // 🔹 Ambil semua user sesuai filter
    let users = await prisma.users.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        email_verified_at: true,
        created_at: true,
        siswa: {
          select: {
            id: true,
            nis: true,
          },
        },
        guru: {
          select: {
            id: true,
            nip: true,
          },
        },
      },
      orderBy: {
        created_at: "desc",
      },
    });

    if (role && role !== "Semua Role") {
      users = users.filter(
        (user) => user.role.toLowerCase() === role.toLowerCase()
      );
    }

    // 🔹 Pagination manual
    const total = users.length;
    const skip = (page - 1) * limit;
    const paginatedUsers = users.slice(skip, skip + limit);
    const totalPages = Math.ceil(total / limit);

    // 🔹 Transformasi data output
    const transformedUsers = paginatedUsers.map((user) => ({
      id: user.id.toString(),
      nama: user.name,
      email: user.email,
      role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
      verified: !!user.email_verified_at,
      createdAt: user.created_at.toISOString(),
      additionalInfo: user.siswa
        ? `NIS: ${user.siswa.nis}`
        : user.guru
        ? `NIP: ${user.guru.nip}`
        : "",
    }));

    const response = {
      users: transformedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("❌ Error fetching users:", error);
    return NextResponse.json(
      {
        users: [],
        pagination: {
          page: 1,
          limit: 100,
          total: 0,
          totalPages: 1,
        },
      },
      { status: 500 }
    );
  }
}


// POST - Create new user - PERBAIKI RESPONSE
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, email, role, password, verified } = body;

    console.log("📝 Create user data:", { nama, email, role, verified });

    // Validation
    if (!nama || !email || !role || !password) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await prisma.users.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email sudah digunakan" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await argon2.hash(password);

    // Create user dalam transaction
    const result = await prisma.$transaction(async (tx) => {
      // Buat user
      const user = await tx.users.create({
        data: {
          name: nama,
          email: email.toLowerCase(),
          password: hashedPassword,
          role: role.toLowerCase(),
          email_verified_at: verified ? new Date() : null,
        },
      });

      console.log("✅ User created:", user.id);

      // Create related record based on role
      if (role.toLowerCase() === "siswa") {
        const siswa = await tx.siswa.create({
          data: {
            user_id: user.id,
            nama: nama
          },
        });
        console.log("✅ Siswa created:", siswa.id);
      } else if (role.toLowerCase() === "guru") {
        const guru = await tx.guru.create({
          data: {
            user_id: user.id,
            nama: nama
          },
        });
        console.log("✅ Guru created:", guru.id);
      } else if (role.toLowerCase() === "dudi") {
        const dudi = await tx.dudi.create({
          data: {
            user_id: user.id,
            nama_perusahaan: nama,
            status: "aktif",
          },
        });
        console.log("✅ DUDI created:", dudi.id);
      }

      return user;
    });

    // PERBAIKAN: Kembalikan response yang konsisten
    return NextResponse.json(
      {
        message: "User berhasil dibuat",
        success: true,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("❌ Error creating user:", error);
    console.error("Error details:", error.message);
    return NextResponse.json(
      {
        error: "Terjadi kesalahan internal server",
        success: false,
      },
      { status: 500 }
    );
  }
}

// PUT - Update user
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID user diperlukan" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { nama, email, role, verified } = body;

    console.log("✏️ Update user data:", { id, nama, email, role, verified });

    // Validation
    if (!nama || !email || !role) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check if email already exists (excluding current user)
    if (email !== existingUser.email) {
      const emailExists = await prisma.users.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (emailExists) {
        return NextResponse.json(
          { error: "Email sudah digunakan" },
          { status: 400 }
        );
      }
    }

    // Update user
    await prisma.users.update({
      where: { id: parseInt(id) },
      data: {
        name: nama,
        email: email.toLowerCase(),
        role: role.toLowerCase(),
        email_verified_at: verified ? new Date() : null,
      },
    });

    return NextResponse.json(
      {
        message: "User berhasil diupdate",
        success: true,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error updating user:", error);
    console.error("Error details:", error.message);
    return NextResponse.json(
      {
        error: "Terjadi kesalahan internal server",
        success: false,
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete user
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID user diperlukan" },
        { status: 400 }
      );
    }

    console.log("🗑️ Delete user ID:", id);

    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { id: parseInt(id) },
      include: {
        siswa: true,
        guru: true,
        dudi: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    console.log("📋 User found with related data:", {
      hasSiswa: !!existingUser.siswa,
      hasGuru: !!existingUser.guru,
      hasDudi: !!existingUser.dudi,
    });

    // Use transaction to ensure all deletions succeed or fail together
    await prisma.$transaction(async (tx) => {
      // Delete related records first (if any)
      if (existingUser.siswa) {
        await tx.siswa.delete({
          where: { user_id: parseInt(id) },
        });
        console.log("✅ Siswa deleted for user:", id);
      } else if (existingUser.guru) {
        await tx.guru.delete({
          where: { user_id: parseInt(id) },
        });
        console.log("✅ Guru deleted for user:", id);
      } else if (existingUser.dudi) {
        await tx.dudi.delete({
          where: { user_id: parseInt(id) },
        });
        console.log("✅ DUDI deleted for user:", id);
      }

      // Delete user
      await tx.users.delete({
        where: { id: parseInt(id) },
      });
      console.log("✅ User deleted:", id);
    });

    return NextResponse.json(
      {
        message: "User berhasil dihapus",
        success: true,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ Error deleting user:", error);
    console.error("Error details:", error.message);
    return NextResponse.json(
      {
        error: "Terjadi kesalahan internal server",
        success: false,
      },
      { status: 500 }
    );
  }
}
