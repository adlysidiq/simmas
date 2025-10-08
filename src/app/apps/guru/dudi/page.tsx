// app/apps/guru/dudi/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import GuruDudiClient from "./GuruDudiClient";
import AppLayout from "@/components/layout/AppLayout";

async function getGuruDudiData(page: number, limit: number, search: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    redirect("/login");
  }

  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search: search,
    });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/guru/dudi?${params}`, {
      headers: {
        Cookie: `accessToken=${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Failed to fetch guru DUDI data:", response.status);
      return {
        daftarDudi: [],
        page: 1,
        limit: 5,
        total: 0,
        totalPages: 1,
        totalDudi: 0,
        totalDudiAktif: 0,
        totalDudiMati: 0,
        siswaMagang: 0,
        rataRataSiswaPerDudi: 0,
        dataPerDudi: [],
      };
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching guru DUDI data:", error);
    return {
      daftarDudi: [],
      page: 1,
      limit: 5,
      total: 0,
      totalPages: 1,
      totalDudi: 0,
      totalDudiAktif: 0,
      totalDudiMati: 0,
      siswaMagang: 0,
      rataRataSiswaPerDudi: 0,
      dataPerDudi: [],
    };
  }
}

export default async function GuruDudiPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; limit?: string; search?: string }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const limit = parseInt(params.limit || "5", 10);
  const search = params.search || "";

  const initialData = await getGuruDudiData(page, limit, search);

  return (
    <AppLayout>
      <GuruDudiClient
        initialData={initialData}
        initialPage={page}
        initialLimit={limit}
        initialSearch={search}
      />
    </AppLayout>
  );
}
