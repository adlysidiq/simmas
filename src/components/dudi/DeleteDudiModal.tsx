// src/components/dudi/DeleteDudiModal.tsx
"use client";

import { useState } from "react";
import { X, AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteDudiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  dudiData: Dudi | null;
}

interface Dudi {
  id: string;
  nama: string;
  _count?: {
    magang: number;
  };
}

export default function DeleteDudiModal({
  isOpen,
  onClose,
  onSuccess,
  dudiData,
}: DeleteDudiModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    if (!dudiData) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/auth/dudi/${dudiData.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal menghapus DUDI");
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error deleting DUDI:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menghapus DUDI. Silakan coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !dudiData) return null;

  const hasMagang = dudiData._count && dudiData._count.magang > 0;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center space-x-3 p-6 border-b border-gray-200">
          <div className="p-2 bg-red-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Hapus DUDI</h2>
            <p className="text-sm text-gray-600">Konfirmasi penghapusan data</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {hasMagang ? (
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Tidak Dapat Dihapus
              </h3>
              <p className="text-gray-600 mb-4">
                DUDI{" "}
                <span className="font-semibold">{dudiData.nama}</span> tidak
                dapat dihapus karena masih memiliki{" "}
                {dudiData._count?.magang} siswa magang.
              </p>
              <p className="text-sm text-gray-500">
                Hapus terlebih dahulu data magang yang terkait dengan DUDI ini.
              </p>
            </div>
          ) : (
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Apakah Anda yakin?
              </h3>
              <p className="text-gray-600">
                Anda akan menghapus DUDI{" "}
                <span className="font-semibold">{dudiData.nama}</span>. Tindakan
                ini tidak dapat dibatalkan.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Batal
          </button>
          {!hasMagang && (
            <button
              onClick={handleDelete}
              disabled={isLoading}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Menghapus...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Hapus DUDI
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
