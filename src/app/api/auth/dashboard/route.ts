import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const totalSiswa = await prisma.siswa.count();
  const totalDudi = await prisma.dudi.count();

  const magangTerbaru = await prisma.magang.findMany({
    orderBy: { created_at: "desc" },
    take: 4,
    include: {
      siswa: {
        select: { nama: true },
      },
      dudi: {
        select: { nama_perusahaan: true },
      },
    },
  });

  const siswaMagang = await prisma.siswa.count({
    where: {
      magang: {
        some: {
          status: "berlangsung",
        },
      },
    }
  });

  const dudiAktif = await prisma.dudi.findMany({
    take: 5,
    where: {
      status: "aktif",
    },
    include: {
      magang: true, // supaya bisa hitung jumlah siswa
    },
  });

  const siswaTerbaru = await prisma.siswa.findMany({
    orderBy: { created_at: "desc" },
  });

  const logbookHariIni = await prisma.logbook.count({
    where: {
      created_at: {
        gte: new Date(new Date().setHours(0, 0, 0, 0)), // mulai dari jam 00:00 hari ini
      },
    }
  });

  const logbookTerbaru = await prisma.logbook.findMany({
    where: {
      created_at: {
        gte: new Date(new Date().setHours(0, 0, 0, 0)), // mulai dari jam 00:00 hari ini
      },
    },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json({
    totalSiswa,
    siswaMagang,
    siswaTerbaru,
    totalDudi,
    logbookHariIni,
    logbookTerbaru,
    dudiAktif,
    magangTerbaru,
  });
}
