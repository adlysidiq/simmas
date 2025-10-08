// src/components/layout/header/HeaderClient.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, User, ChevronDown, GraduationCap } from "lucide-react";
import Image from "next/image";

interface User {
  name: string;
  role: string;
  email: string;
  id: string;
}

interface SchoolSettings {
  logo_url: string | null;
  nama_sekolah: string;
}

export default function HeaderClient({ user }: { user: User }) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>({
    logo_url: null,
    nama_sekolah: "SIMMAS",
  });
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchSchoolSettings() {
      try {
        const res = await fetch("/api/school-settings");
        if (res.ok) {
          const data = await res.json();
          if (data.ok) {
            setSchoolSettings(data.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch school settings", err);
      }
    }
    fetchSchoolSettings();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        router.push("/login");
      }
    } catch (error) {
      console.error("Logout failed", error);
    }
  }

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: "bg-purple-100 text-purple-700 border-purple-200",
      siswa: "bg-blue-100 text-blue-700 border-blue-200",
      guru: "bg-green-100 text-green-700 border-green-200",
      dudi: "bg-orange-100 text-orange-700 border-orange-200",
    };
    return colors[role] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: "bg-purple-500",
      siswa: "bg-blue-500",
      guru: "bg-green-500",
      dudi: "bg-orange-500",
    };
    return colors[role] || "bg-gray-500";
  };

  return (
    <header className="h-18 bg-white border-b shadow-sm sticky top-0 z-40 px-4 lg:px-6">
      <div className="h-full flex items-center justify-between max-w-screen-2xl mx-auto">
        {/* Left Section - School Info */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg text-black overflow-hidden ">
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
          <div className="hidden md:flex flex-col">
            <h1 className="font-bold text-lg leading-tight text-gray-800">
              {schoolSettings.nama_sekolah}
            </h1>
            <p className="text-xs text-gray-500 leading-tight">
              Sistem Informasi Manajemen Magang
            </p>
          </div>
        </div>

        {/* Right Section - User Info & Actions */}
        <div className="flex items-center gap-3">
          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all duration-200 ${
                dropdownOpen
                  ? "bg-blue-50 border-blue-200 shadow-md"
                  : "hover:bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold shadow-sm ${getRoleBadgeColor(
                    user.role
                  )}`}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden lg:flex flex-col items-start">
                  <span className="text-sm font-semibold text-gray-800 leading-tight pb-1">
                    {user.name}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border capitalize font-medium ${getRoleColor(
                      user.role
                    )}`}
                  >
                    {user.role}
                  </span>
                </div>
              </div>
              <ChevronDown
                size={16}
                className={`text-gray-500 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border overflow-hidden">
                {/* User Info Section */}
                <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-b">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md ${getRoleBadgeColor(
                        user.role
                      )}`}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {user.email}
                      </p>
                      <span
                        className={`inline-block text-xs px-2 py-1 rounded-full border capitalize font-medium mt-1 ${getRoleColor(
                          user.role
                        )}`}
                      >
                        {user.role}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-left text-red-600"
                  >
                    <LogOut size={18} />
                    <span className="text-sm font-medium">Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}