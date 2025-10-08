// app/api/jurusan/route.js
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const jurusan = await prisma.jurusan.findMany({
      select: {
        id: true,
        jurusan: true
      },
      orderBy: {
        jurusan: 'asc'
      }
    });

    return NextResponse.json({
      success: true,
      data: jurusan
    });
  } catch (error) {
    console.error('Error fetching jurusan:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal mengambil data jurusan' 
      },
      { status: 500 }
    );
  }
}