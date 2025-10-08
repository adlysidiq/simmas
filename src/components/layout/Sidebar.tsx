// src/components/layout/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Home,
  Building2,
  BookOpen,
  Briefcase,
  Settings,
  User,
  Menu,
  X,
  MapPin,
} from "lucide-react";
import Image from "next/image";

const menuItems = [
  {
    name: "Dashboard",
    href: "/apps/dashboard",
    icon: Home,
    description: "Ringkasan aktivitas",
    descriptionAdmin: "Ringkasan sistem",
    roles: ["admin", "siswa", "guru", "dudi"],
  },
  {
    name: "DUDI",
    href: "/apps/dudi",
    icon: Building2,
    description: "Dunia Usaha & Industri",
    descriptionAdmin: "Manajemen DUDI",
    roles: ["admin", "siswa", "guru", "dudi"],
  },
  {
    name: "Jurnal Harian",
    href: "/apps/jurnal-harian",
    icon: BookOpen,
    description: "Catatan harian",
    roles: ["siswa", "guru", "dudi"],
  },
  {
    name: "Magang",
    href: "/apps/magang",
    icon: Briefcase,
    description: "Data siswa magang",
    roles: ["siswa", "guru", "dudi"],
  },
  {
    name: "Pengguna",
    href: "/apps/pengguna",
    icon: User,
    descriptionAdmin: "Manajemen user",
    roles: ["admin"],
  },
  {
    name: "Pengaturan",
    href: "/apps/pengaturan",
    icon: Settings,
    descriptionAdmin: "Konfigurasi sistem",
    roles: ["admin"],
  },
  {
    name: "Profile",
    href: "/apps/profile",
    icon: User,
    description: "Kontrol data siswa",
    descriptionAdmin: "Ringkasan sistem",
    roles: ["siswa", "guru"],
  },
];

const getRoleBasedPath = (basePath: string, role: string): string => {
  const rolePaths: Record<string, Record<string, string>> = {
    admin: {
      "/apps/dashboard": "/apps/admin/dashboard",
      "/apps/pengguna": "/apps/admin/pengguna",
      "/apps/pengaturan": "/apps/admin/pengaturan",
      "/apps/dudi": "/apps/admin/dudi",
    },
    guru: {
      "/apps/dashboard": "/apps/guru/dashboard",
      "/apps/jurnal-harian": "/apps/guru/jurnal-harian",
      "/apps/magang": "/apps/guru/magang",
      "/apps/dudi": "/apps/guru/dudi",
      "/apps/profile": "/apps/guru/profile",
    },
    siswa: {
      "/apps/dashboard": "/apps/siswa/dashboard",
      "/apps/jurnal-harian": "/apps/siswa/jurnal-harian",
      "/apps/magang": "/apps/siswa/magang",
      "/apps/dudi": "/apps/siswa/dudi",
      "/apps/profile": "/apps/siswa/profile",
    },
    dudi: {
      "/apps/dashboard": "/apps/dudi/dashboard",
      "/apps/jurnal-harian": "/apps/dudi/jurnal-harian",
      "/apps/magang": "/apps/dudi/magang",
      "/apps/dudi": "/apps/dudi/dudi",
    },
  };

  return rolePaths[role]?.[basePath] || basePath;
};

interface SchoolSettings {
  logo_url: string | null;
  nama_sekolah: string;
  alamat: string;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>({
    logo_url: null,
    nama_sekolah: "SIMMAS",
    alamat: "",
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false); // 👈 sidebar toggle desktop

  useEffect(() => {
    async function fetchData() {
      try {
        const userRes = await fetch("/api/auth/me", { credentials: "include" });
        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData);
        }

        const schoolRes = await fetch("/api/school-settings");
        if (schoolRes.ok) {
          const schoolData = await schoolRes.json();
          if (schoolData.ok) {
            setSchoolSettings(schoolData.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Header Mobile */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b shadow-sm">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg text-black overflow-hidden">
                {schoolSettings.logo_url ? (
                  <Image
                    src={schoolSettings.logo_url}
                    alt="Logo Sekolah"
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                ) : (
                  <GraduationCap size={16} />
                )}
              </div>
              <div className="flex flex-col">
                <div className="font-bold text-md leading-none">SIMMAS</div>
                {user && (
                  <div className="text-xs text-gray-500 leading-none capitalize">
                    Panel {user.role}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay Mobile */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-white border-r transform transition-all duration-300 ease-in-out flex flex-col
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        ${isCollapsed ? "w-20" : "w-64"} 
        mt-16 lg:mt-0`}
      >
        {/* Header Desktop */}
        <div className="hidden lg:flex items-center justify-between gap-2 p-4 bg-white border-b">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg text-black overflow-hidden">
              {schoolSettings.logo_url ? (
                <Image
                  src={schoolSettings.logo_url}
                  alt="Logo Sekolah"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              ) : (
                <GraduationCap size={20} />
              )}
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <div className="font-bold text-lg leading-none">SIMMAS</div>
                {user && (
                  <div className="text-sm text-gray-500 leading-none capitalize">
                    Panel {user.role}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tombol toggle sidebar (hamburger 3 garis) */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Navigasi */}
        <nav className="flex-1 space-y-2 p-3 overflow-y-auto">
          {menuItems
            .filter((item) => (user ? item.roles.includes(user.role) : false))
            .map((item) => {
              const actualHref = user
                ? getRoleBasedPath(item.href, user.role)
                : item.href;
              const isActive = pathname === actualHref;

              return (
                <Link
                  key={item.name}
                  href={actualHref}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors duration-300 ${
                    isActive
                      ? "bg-gradient-to-tr from-cyan-400 to-sky-500 text-white shadow-md shadow-blue-500/50"
                      : "hover:bg-blue-100 text-gray-700 hover:shadow-md hover:shadow-blue-400/30"
                  }`}
                >
                  <item.icon size={20} />
                  {!isCollapsed && (
                    <div className="flex flex-col gap-1">
                      <div className="font-bold text-sm leading-none">
                        {item.name}
                      </div>
                      <div className="text-xs leading-none">
                        {user?.role === "admin"
                          ? item.descriptionAdmin || item.description
                          : item.description}
                      </div>
                    </div>
                  )}
                </Link>
              );
            })}
        </nav>

        {/* Footer Info Sekolah */}
        <div
          className={`p-4 border-t bg-gradient-to-br from-blue-50 to-cyan-50 transition-all duration-300 ${
            isCollapsed ? "hidden" : "block"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-white shadow-sm overflow-hidden flex-shrink-0">
              {schoolSettings.logo_url ? (
                <Image
                  src={schoolSettings.logo_url}
                  alt="Logo Sekolah"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              ) : (
                <GraduationCap size={24} className="text-cyan-500" />
              )}
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <div className="font-bold text-sm leading-tight text-gray-800 truncate">
                {schoolSettings.nama_sekolah}
              </div>
              {schoolSettings.alamat && (
                <div className="flex items-start gap-1 text-xs text-gray-600">
                  <MapPin size={12} className="mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2 leading-tight">
                    {schoolSettings.alamat}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
