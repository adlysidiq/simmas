// components/magang/DeleteMagangModal.tsx
"use client"

import React, { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'

interface DeleteMagangModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  magangData: any
}

export default function DeleteMagangModal({ isOpen, onClose, onSuccess, magangData }: DeleteMagangModalProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    setLoading(true)

    try {
      const res = await fetch(`/api/guru/magang/${magangData.id}`, {
        method: 'DELETE'
      })

      const result = await res.json()

      if (res.ok && result.success) {
        toast.success('Data magang berhasil dihapus')
        onSuccess()
        onClose()
      } else {
        toast.error(result.error || 'Gagal menghapus data magang')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Terjadi kesalahan saat menghapus data')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen || !magangData) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30">
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Hapus Data Magang
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Apakah Anda yakin ingin menghapus data magang siswa <strong>{magangData.siswa?.nama}</strong> di <strong>{magangData.dudi?.nama_perusahaan}</strong>?
              </p>
              <p className="text-sm text-red-600">
                Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data logbook terkait.
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Menghapus...' : 'Hapus'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}