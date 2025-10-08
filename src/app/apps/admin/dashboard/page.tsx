// src/app/apps/dashboard/page.tsx
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import {
  Calendar,
  GraduationCap,
  Building2,
  Users,
  BookOpen,
} from "lucide-react";

async function getDashboardData() {
  const res = await fetch(`http://localhost:3000/api/auth/dashboard`, {
    cache: "no-store",
  });
  return res.json();
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID");
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <AppLayout>
      <div className="px-6 py-3 space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-3">
          <Card className="shadow-md rounded-2xl">
            <CardContent className="flex items-center gap-3 p-5">
              <Users className="text-sky-500" size={28} />
              <div>
                <p className="text-2xl font-bold">{data.totalSiswa}</p>
                <p className="text-gray-500 text-sm">Total Siswa</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md rounded-2xl">
            <CardContent className="flex items-center gap-3 p-5">
              <Building2 className="text-green-500" size={28} />
              <div>
                <p className="text-2xl font-bold">{data.totalDudi}</p>
                <p className="text-gray-500 text-sm">DUDI Partner</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md rounded-2xl">
            <CardContent className="flex items-center gap-3 p-5">
              <GraduationCap className="text-purple-500" size={28} />
              <div>
                <p className="text-2xl font-bold">{data.siswaMagang}</p>
                <p className="text-gray-500 text-sm">Siswa Magang</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md rounded-2xl">
            <CardContent className="flex items-center gap-3 p-5">
              <BookOpen className="text-orange-500" size={28} />
              <div>
                <p className="text-2xl font-bold">{data.logbookHariIni}</p>
                <p className="text-gray-500 text-sm">Logbook Hari Ini</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Magang terbaru */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-3">
          <Card className="lg:col-span-2 shadow-md rounded-2xl">
            <CardContent className="p-5 space-y-4">
              <h2 className="font-semibold text-lg">Magang Terbaru</h2>
              <div className="space-y-3">
                {data.magangTerbaru.map((m: any, i: number) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-sky-50 border flex justify-between items-center"
                  >
                    <div>
                      <p className="font-semibold">{m.siswa.nama}</p>
                      <p className="text-sm text-gray-500">
                        {m.dudi.nama_perusahaan}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar className="w-3 h-3" />
                        {formatDate(m.tanggal_mulai)} -{" "}
                        {formatDate(m.tanggal_selesai)}
                      </p>
                    </div>
                    <span className="text-green-600 text-sm font-medium">
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* DUDI Aktif */}
          <Card className="shadow-md rounded-2xl">
            <CardContent className="p-5 space-y-4">
              <h2 className="font-semibold text-lg">DUDI Aktif</h2>
              <div className="space-y-3 text-sm">
                {data.dudiAktif.map((d: any, i: number) => (
                  <div key={i} className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{d.nama_perusahaan}</p>
                      <p className="text-xs text-gray-500">{d.alamat}</p>
                      <p className="text-xs text-gray-500">{d.telepon}</p>
                    </div>
                    <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-lg">
                      {d.magang.length} siswa
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Logbook Terbaru */}
        <Card className="shadow-md rounded-2xl py-3">
          <CardContent className="p-5 space-y-4">
            <h2 className="font-semibold text-lg">Logbook Terbaru</h2>
            <div className="space-y-3">
              {data.logbookTerbaru.map((l: any, i: number) => (
                <div
                  key={i}
                  className="flex justify-between p-4 items-center rounded-xl bg-gray-50 border"
                >
                  <div>
                    <p className="text-sm">{l.kegiatan}</p>
                    <p className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {formatDate(l.tanggal)}
                    </p>
                    <p className="text-xs text-cyan-600 font-medium italic">
                      Kendala: {l.kendala}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-lg
                    ${
                      l.status_verifikasi === "pending"
                        ? "bg-yellow-100 text-yellow-600"
                        : l.status_verifikasi === "disetujui"
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {l.status_verifikasi}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
