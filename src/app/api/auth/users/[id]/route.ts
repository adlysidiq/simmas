import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import argon2 from "argon2";

// GET - Get user by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "ID user tidak valid" },
        { status: 400 }
      );
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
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
          }
        },
        guru: {
          select: {
            id: true,
            nip: true,
          }
        },
        dudi: {
          select: {
            id: true,
            nama_perusahaan: true,
          }
        }
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const transformedUser = {
      id: user.id.toString(),
      nama: user.name,
      email: user.email,
      role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
      verified: !!user.email_verified_at,
      createdAt: user.created_at.toISOString().split('T')[0],
      additionalInfo: user.siswa ? `NIS: ${user.siswa.nis}` : 
                     user.guru ? `NIP: ${user.guru.nip}` : 
                     user.dudi ? `Perusahaan: ${user.dudi.nama_perusahaan}` : ''
    };

    return NextResponse.json({ data: transformedUser });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}

// PUT - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id);
    const body = await request.json();
    const { nama, email, role, verified } = body;

    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "ID user tidak valid" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { id: userId },
      include: {
        siswa: true,
        guru: true,
        dudi: true,
      }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check if email is already used by another user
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

    // Update user data
    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        name: nama,
        email: email.toLowerCase(),
        role: role.toLowerCase(),
        email_verified_at: verified ? new Date() : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        email_verified_at: true,
        created_at: true,
      },
    });

    // Update related records if role changed
    if (role.toLowerCase() !== existingUser.role) {
      // Delete old role records
      if (existingUser.siswa) {
        await prisma.siswa.delete({ where: { user_id: userId } });
      }
      if (existingUser.guru) {
        await prisma.guru.delete({ where: { user_id: userId } });
      }
      if (existingUser.dudi) {
        await prisma.dudi.delete({ where: { user_id: userId } });
      }

      // Create new role records
      if (role.toLowerCase() === "siswa") {
        await prisma.siswa.create({
          data: {
            user_id: userId,
            nama: nama,
            nis: `NIS${userId.toString().padStart(4, '0')}`,
          },
        });
      } else if (role.toLowerCase() === "guru") {
        await prisma.guru.create({
          data: {
            user_id: userId,
            nama: nama,
            nip: `NIP${userId.toString().padStart(4, '0')}`,
          },
        });
      } else if (role.toLowerCase() === "dudi") {
        await prisma.dudi.create({
          data: {
            user_id: userId,
            nama_perusahaan: nama,
            status: "aktif",
          },
        });
      }
    } else {
      // Update existing related records name
      if (existingUser.siswa) {
        await prisma.siswa.update({
          where: { user_id: userId },
          data: { nama: nama },
        });
      } else if (existingUser.guru) {
        await prisma.guru.update({
          where: { user_id: userId },
          data: { nama: nama },
        });
      } else if (existingUser.dudi) {
        await prisma.dudi.update({
          where: { user_id: userId },
          data: { nama_perusahaan: nama },
        });
      }
    }

    const transformedUser = {
      id: updatedUser.id.toString(),
      nama: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role.charAt(0).toUpperCase() + updatedUser.role.slice(1),
      verified: !!updatedUser.email_verified_at,
      createdAt: updatedUser.created_at.toISOString().split('T')[0],
    };

    return NextResponse.json({
      message: "User berhasil diupdate",
      data: transformedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}

// DELETE - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "ID user tidak valid" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { id: userId },
      include: {
        siswa: true,
        guru: true,
        dudi: true,
      }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check if user has related data that prevents deletion
    if (existingUser.siswa) {
      const hasMagang = await prisma.magang.count({
        where: { siswa_id: existingUser.siswa.id },
      });

      if (hasMagang > 0) {
        return NextResponse.json(
          { error: "Tidak dapat menghapus user yang memiliki data magang" },
          { status: 400 }
        );
      }
    }

    if (existingUser.dudi) {
      const hasMagang = await prisma.magang.count({
        where: { dudi_id: existingUser.dudi.id },
      });

      if (hasMagang > 0) {
        return NextResponse.json(
          { error: "Tidak dapat menghapus DUDI yang memiliki data magang" },
          { status: 400 }
        );
      }
    }

    // Delete user and related records in transaction
    await prisma.$transaction(async (tx) => {
      // Delete related records first
      if (existingUser.siswa) {
        await tx.siswa.delete({ where: { user_id: userId } });
      }
      if (existingUser.guru) {
        await tx.guru.delete({ where: { user_id: userId } });
      }
      if (existingUser.dudi) {
        await tx.dudi.delete({ where: { user_id: userId } });
      }

      // Delete user
      await tx.users.delete({ where: { id: userId } });
    });

    return NextResponse.json({
      message: "User berhasil dihapus",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}