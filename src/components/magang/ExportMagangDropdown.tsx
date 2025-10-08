// components/magang/ExportMagangDropdown.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { Download, FileText, FileSpreadsheet, ChevronDown } from "lucide-react";
import { toast } from "sonner";

interface ExportMagangDropdownProps {
  searchParams?: {
    search?: string;
    status?: string;
  };
}

export default function ExportMagangDropdown({
  searchParams = {},
}: ExportMagangDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleExport = async (format: "pdf" | "excel") => {
    setIsExporting(true);
    setIsOpen(false);

    try {
      // Build query params
      const params = new URLSearchParams();
      if (searchParams.search) params.set("search", searchParams.search);
      if (searchParams.status) params.set("status", searchParams.status);
      params.set("format", format); // Fetch the export

      const response = await fetch(`/api/guru/magang/export?${params}`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Export gagal");
      }
      let filename = `Laporan_Magang_${
        new Date().toISOString().split("T")[0]
      }.${format === "pdf" ? "pdf" : "xlsx"}`;

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Export berhasil!");
    } catch (error) {
      console.error("Error exporting:", error);
      toast.error("Export gagal. Silakan coba lagi.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isExporting}
        className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Download size={16} />
        {isExporting ? "Exporting..." : "Export"}
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="py-1">
            <button
              onClick={() => handleExport("pdf")}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <FileText size={18} className="text-red-500" />
              <span>Export as PDF</span>
            </button>
            <button
              onClick={() => handleExport("excel")}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <FileSpreadsheet size={18} className="text-green-600" />
              <span>Export as Excel</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
