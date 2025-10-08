"use client";
import React, { useState, useEffect } from "react";
import { Calendar, Building2, MapPin, Award, Users } from "lucide-react";

export default function StatusMagangSaya() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMagangStatus();
  }, []);

  const fetchMagangStatus = async () => {
    try {
      setLoading(true);
      // API akan otomatis ambil data dari cookie accessToken
      const response = await fetch("/api/siswa/magang/status", {
        cache: "no-store",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || errorData.error || "Gagal mengambil data"
        );
      }

      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        label: "Pending",
      },
      diterima: { bg: "bg-green-100", text: "text-green-700", label: "Aktif" },
      ditolak: { bg: "bg-red-100", text: "text-red-700", label: "Ditolak" },
      berlangsung: {
        bg: "bg-blue-100",
        text: "text-blue-700",
        label: "Berlangsung",
      },
      selesai: { bg: "bg-green-100", text: "text-green-700", label: "Selesai" },
      dibatalkan: {
        bg: "bg-red-100",
        text: "text-red-700",
        label: "Dibatalkan",
      },
    };

    const config = statusConfig[status] || statusConfig["pending"];

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}
      >
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Memuat data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm p-6 max-w-md">
          <div className="text-red-600 font-semibold mb-2">
            Terjadi Kesalahan
          </div>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={fetchMagangStatus}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-gray-600">Tidak ada data</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Status Magang Saya
        </h1>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6 text-blue-600">
            <Users className="w-5 h-5" />
            <h2 className="text-lg font-semibold">Data Magang</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Kolom Kiri */}
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600">Nama Siswa</label>
                <p className="text-gray-900 font-medium">{data.siswa.nama}</p>
              </div>

              <div>
                <label className="text-sm text-gray-600">Kelas</label>
                <p className="text-gray-900 font-medium">{data.siswa.kelas}</p>
              </div>

              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-gray-500 mt-1" />
                <div className="flex-1">
                  <label className="text-sm text-gray-600">
                    Nama Perusahaan
                  </label>
                  {/* Nama Perusahaan */}
                  <p className="text-gray-900 font-medium">
                    {data.magang?.perusahaan?.nama || "-"}
                  </p>

                  {/* PIC */}
                  {data.magang?.perusahaan?.penanggung_jawab && (
                    <p className="text-sm text-gray-600 mt-1">
                      PIC: {data.magang.perusahaan.penanggung_jawab}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-gray-500 mt-1" />
                <div>
                  <label className="text-sm text-gray-600">
                    Periode Magang
                  </label>
                  {/* Periode Magang */}
                  <p className="text-gray-900 font-medium">
                    {data.magang?.periode
                      ? `${formatDate(
                          data.magang.periode.mulai
                        )} s.d ${formatDate(data.magang.periode.selesai)}`
                      : "-"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-gray-500 mt-1" />
                <div>
                  <label className="text-sm text-gray-600">Nilai Akhir</label>
                  {/* Nilai Akhir */}
                  <p className="text-gray-900 font-medium text-xl">
                    {data.magang?.nilai_akhir || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* Kolom Kanan */}
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600">NIS</label>
                <p className="text-gray-900 font-medium">{data.siswa.nis}</p>
              </div>

              <div>
                <label className="text-sm text-gray-600">Jurusan</label>
                <p className="text-gray-900 font-medium">
                  {data.siswa.jurusan}
                </p>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-500 mt-1" />
                <div className="flex-1">
                  <label className="text-sm text-gray-600">
                    Alamat Perusahaan
                  </label>
                  {/* Alamat Perusahaan */}
                  <p className="text-gray-900 font-medium">
                    {data.magang?.perusahaan?.alamat || "-"}
                  </p>
                  {data.magang?.perusahaan?.telepon && (
                    <p className="text-sm text-gray-600 mt-1">
                      Telp: {data.magang.perusahaan.telepon}
                    </p>
                  )}
                </div>
              </div>

              {/* Status */}
              <div className="mt-1">
                {data.magang?.status ? getStatusBadge(data.magang.status) : "-"}
              </div>

              {/* Guru Pembimbing */}
              {data.magang?.guru_pembimbing ? (
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-gray-500 mt-1" />
                  <div>
                    <label className="text-sm text-gray-600">
                      Guru Pembimbing
                    </label>
                    <p className="text-gray-900 font-medium">
                      {data.magang.guru_pembimbing.nama}
                    </p>
                    <p className="text-sm text-gray-600">
                      NIP: {data.magang.guru_pembimbing.nip}
                    </p>
                    {data.magang.guru_pembimbing.telepon && (
                      <p className="text-sm text-gray-600">
                        Telp: {data.magang.guru_pembimbing.telepon}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-600">Guru pembimbing: -</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
