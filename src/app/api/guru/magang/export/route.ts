// app/api/guru/magang/export/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as jose from "jose";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Helper function untuk verify token
async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET not configured");
  }
  const secretKey = new TextEncoder().encode(secret);
  const { payload } = await jose.jwtVerify(token, secretKey);
  return payload;
}

// GET - Export data magang
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = await verifyToken(token);
    } catch (error) {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 401 });
    }

    if (decoded.role !== "guru") {
      return NextResponse.json(
        { error: "Hanya guru yang dapat mengakses endpoint ini" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "pdf";
    const search = searchParams.get("search") || "";
    const statusFilter = searchParams.get("status") || "selesai";

    const where: any = {
      status: statusFilter.toLowerCase(),
    };

    if (search) {
      where.OR = [
        { siswa: { nama: { contains: search, mode: "insensitive" } } },
        { siswa: { nis: { contains: search, mode: "insensitive" } } },
        {
          dudi: {
            nama_perusahaan: { contains: search, mode: "insensitive" },
          },
        },
        { guru: { nama: { contains: search, mode: "insensitive" } } },
      ];
    }

    const magangList = await prisma.magang.findMany({
      where,
      include: {
        siswa: {
          select: {
            id: true,
            nama: true,
            nis: true,
            kelas: true,
            jurusan: true,
          },
        },
        guru: {
          select: {
            id: true,
            nama: true,
            nip: true,
          },
        },
        dudi: {
          select: {
            id: true,
            nama_perusahaan: true,
            alamat: true,
            penanggung_jawab: true,
          },
        },
      },
      orderBy: {
        tanggal_selesai: "desc",
      },
    });

    if (magangList.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data untuk di-export" },
        { status: 404 }
      );
    }

    // Get school settings
    const schoolSettings = await prisma.school_settings.findFirst({
      select: {
        nama_sekolah: true,
        alamat: true,
        telepon: true,
        email: true,
        website: true,
        kepala_sekolah: true,
        npsn: true,
      },
    });

    if (format === "pdf") {
      return await generatePDF(magangList, schoolSettings);
    } else if (format === "excel") {
      return await generateExcel(magangList, schoolSettings);
    } else if (format === "csv") {
      return await generateCSV(magangList, schoolSettings);
    } else {
      return NextResponse.json(
        { error: "Format tidak valid" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Error exporting magang:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

async function generateCSV(magangList: any[], schoolSettings: any) {
  const headers = [
    "No",
    "Nama Siswa",
    "NIS",
    "Kelas",
    "Jurusan",
    "Guru Pembimbing",
    "DUDI",
    "Tanggal Mulai",
    "Tanggal Selesai",
    "Nilai",
  ];

  const csvRows = magangList.map((magang, index) => [
    (index + 1).toString(),
    `"${magang.siswa.nama.replace(/"/g, '""')}"`,
    `"${magang.siswa.nis}"`,
    `"${magang.siswa.kelas}"`,
    `"${magang.siswa.jurusan}"`,
    `"${magang.guru?.nama || "-"}"`,
    `"${magang.dudi.nama_perusahaan.replace(/"/g, '""')}"`,
    new Date(magang.tanggal_mulai).toLocaleDateString("id-ID"),
    new Date(magang.tanggal_selesai).toLocaleDateString("id-ID"),
    magang.nilai_akhir ? magang.nilai_akhir.toString() : "-",
  ]);

  const metadata = [];
  if (schoolSettings) {
    metadata.push(["LAPORAN DATA SISWA MAGANG"]);
    metadata.push([schoolSettings.nama_sekolah]);
    metadata.push([
      `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`,
    ]);
    metadata.push([]);
  }

  // Footer data
  const footer = [];
  footer.push([]);
  footer.push([`Total: ${magangList.length} siswa magang`]);
  if (schoolSettings) {
    footer.push([]);
    footer.push(["--- Informasi Sekolah ---"]);
    footer.push([`${schoolSettings.nama_sekolah}`]);
    footer.push([`Alamat: ${schoolSettings.alamat}`]);
    if (schoolSettings.telepon)
      footer.push([`Telepon: ${schoolSettings.telepon}`]);
    if (schoolSettings.email) footer.push([`Email: ${schoolSettings.email}`]);
    if (schoolSettings.website)
      footer.push([`Website: ${schoolSettings.website}`]);
    footer.push([`NPSN: ${schoolSettings.npsn}`]);
    if (schoolSettings.kepala_sekolah)
      footer.push([`Kepala Sekolah: ${schoolSettings.kepala_sekolah}`]);
  }

  const csvContent = [...metadata, headers, ...csvRows, ...footer]
    .map((row) => row.join(","))
    .join("\n");

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="Laporan_Magang_${
        new Date().toISOString().split("T")[0]
      }.csv"`,
    },
  });
}

async function generatePDF(magangList: any[], schoolSettings: any) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Header - Minimalist
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Laporan Data Siswa Magang", 148, 15, { align: "center" });

  if (schoolSettings) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(schoolSettings.nama_sekolah, 148, 21, { align: "center" });
  }

  doc.setFontSize(8);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`, 280, 15, {
    align: "right",
  });

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(14, 25, 283, 25);

  // Table Header - Simplified
  const tableColumn = [
    "No",
    "Nama Siswa",
    "NIS",
    "Kelas",
    "Jurusan",
    "Guru Pembimbing",
    "DUDI",
    "Mulai",
    "Selesai",
    "Nilai",
  ];

  const tableRows = magangList.map((magang, index) => [
    (index + 1).toString(),
    magang.siswa.nama,
    magang.siswa.nis,
    magang.siswa.kelas,
    magang.siswa.jurusan,
    magang.guru?.nama || "-",
    magang.dudi.nama_perusahaan,
    new Date(magang.tanggal_mulai).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    new Date(magang.tanggal_selesai).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    magang.nilai_akhir ? magang.nilai_akhir.toString() : "-",
  ]);

  autoTable(doc, {
    startY: 28,
    head: [tableColumn],
    body: tableRows,
    theme: "plain",
    headStyles: {
      fillColor: [240, 240, 240],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
    },
    styles: {
      fontSize: 7,
      cellPadding: 1.5,
      lineColor: [220, 220, 220],
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: 30 },
      2: { cellWidth: 18 },
      3: { cellWidth: 15, halign: "center" },
      4: { cellWidth: 25 },
      5: { cellWidth: 30 },
      6: { cellWidth: 35 },
      7: { cellWidth: 18, halign: "center" },
      8: { cellWidth: 18, halign: "center" },
      9: { cellWidth: 12, halign: "center" },
    },
    margin: { top: 28, right: 14, bottom: 40, left: 14 },
    didDrawPage: function (data) {
      // Footer
      const pageHeight = doc.internal.pageSize.height;
      const footerY = pageHeight - 30;

      doc.setLineWidth(0.3);
      doc.line(14, footerY - 5, 283, footerY - 5);

      if (schoolSettings) {
        doc.setFontSize(7);
        doc.setFont("helvetica", "bold");
        doc.text(schoolSettings.nama_sekolah, 148, footerY, {
          align: "center",
        });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);

        let footerText = schoolSettings.alamat;
        if (schoolSettings.telepon) footerText += ` | Tel: ${schoolSettings.telepon}`;
        if (schoolSettings.email) footerText += ` | ${schoolSettings.email}`;
        if (schoolSettings.website) footerText += ` | ${schoolSettings.website}`;

        doc.text(footerText, 148, footerY + 4, { align: "center" });

        let footerText2 = `NPSN: ${schoolSettings.npsn}`;
        if (schoolSettings.kepala_sekolah)
          footerText2 += ` | Kepala Sekolah: ${schoolSettings.kepala_sekolah}`;

        doc.text(footerText2, 148, footerY + 8, { align: "center" });
      }

      // Page number
      doc.setFontSize(7);
      doc.text(
        `Halaman ${data.pageNumber}`,
        283,
        pageHeight - 10,
        { align: "right" }
      );
    },
  });

  // Summary on last page
  const finalY = (doc as any).lastAutoTable.finalY || 28;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(`Total: ${magangList.length} siswa magang`, 14, finalY + 8);

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Laporan_Magang_${
        new Date().toISOString().split("T")[0]
      }.pdf"`,
    },
  });
}

async function generateExcel(magangList: any[], schoolSettings: any) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Data Magang");

  // Column widths
  worksheet.columns = [
    { width: 5 },
    { width: 25 },
    { width: 15 },
    { width: 12 },
    { width: 20 },
    { width: 25 },
    { width: 30 },
    { width: 15 },
    { width: 15 },
    { width: 10 },
  ];

  // Header
  worksheet.addRow(["LAPORAN DATA SISWA MAGANG"]);
  if (schoolSettings) {
    worksheet.addRow([schoolSettings.nama_sekolah]);
  }
  worksheet.addRow([`Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`]);
  worksheet.addRow([]);

  // Column Headers
  const headerRow = worksheet.addRow([
    "No",
    "Nama Siswa",
    "NIS",
    "Kelas",
    "Jurusan",
    "Guru Pembimbing",
    "DUDI",
    "Tanggal Mulai",
    "Tanggal Selesai",
    "Nilai",
  ]);

  // Data Rows
  magangList.forEach((magang, index) => {
    worksheet.addRow([
      index + 1,
      magang.siswa.nama,
      magang.siswa.nis,
      magang.siswa.kelas,
      magang.siswa.jurusan,
      magang.guru?.nama || "-",
      magang.dudi.nama_perusahaan,
      new Date(magang.tanggal_mulai).toLocaleDateString("id-ID"),
      new Date(magang.tanggal_selesai).toLocaleDateString("id-ID"),
      magang.nilai_akhir ? parseFloat(magang.nilai_akhir.toString()) : "-",
    ]);
  });

  // Summary
  worksheet.addRow([]);
  worksheet.addRow([`Total: ${magangList.length} siswa magang`]);

  // Footer - School Information
  if (schoolSettings) {
    worksheet.addRow([]);
    worksheet.addRow([schoolSettings.nama_sekolah]);
    worksheet.addRow([`Alamat: ${schoolSettings.alamat}`]);
    if (schoolSettings.telepon)
      worksheet.addRow([`Telepon: ${schoolSettings.telepon}`]);
    if (schoolSettings.email)
      worksheet.addRow([`Email: ${schoolSettings.email}`]);
    if (schoolSettings.website)
      worksheet.addRow([`Website: ${schoolSettings.website}`]);
    worksheet.addRow([`NPSN: ${schoolSettings.npsn}`]);
    if (schoolSettings.kepala_sekolah)
      worksheet.addRow([`Kepala Sekolah: ${schoolSettings.kepala_sekolah}`]);
  }

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Laporan_Magang_${
        new Date().toISOString().split("T")[0]
      }.xlsx"`,
    },
  });
}