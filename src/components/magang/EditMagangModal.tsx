// components/magang/EditMagangModal.tsx
"use client"

import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'

interface EditMagangModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  magangData: any
}

export default function EditMagangModal({ isOpen, onClose, onSuccess, magangData }: EditMagangModalProps) {
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    tanggal_mulai: '',
    tanggal_selesai: '',
    status: '',
    nilai_akhir: ''
  })

  useEffect(() => {
    if (magangData && isOpen) {
      setFormData({
        tanggal_mulai: magangData.tanggal_mulai ? new Date(magangData.tanggal_mulai).toISOString().split('T')[0] : '',
        tanggal_selesai: magangData.tanggal_selesai ? new Date(magangData.tanggal_selesai).toISOString().split('T')[0] : '',
        status: magangData.status || '',
        nilai_akhir: magangData.nilai_akhir?.toString() || ''
      })
    }
  }, [magangData, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch(`/api/guru/magang/${magangData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await res.json()

      if (res.ok && result.success) {
        toast.success('Data magang berhasil diupdate')
        onSuccess()
        onClose()
      } else {
        toast.error(result.error || 'Gagal mengupdate data magang')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Terjadi kesalahan saat mengupdate data')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen || !magangData) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30">
      <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Edit Data Siswa Magang</h3>
            <p className="text-sm text-gray-500 mt-1">Perbarui informasi data magang siswa</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Info Siswa */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Siswa</p>
                <p className="font-medium text-gray-900">{magangData.siswa?.nama}</p>
                <p className="text-gray-500 text-xs">{magangData.siswa?.nis}</p>
              </div>
              <div>
                <p className="text-gray-500">DUDI</p>
                <p className="font-medium text-gray-900">{magangData.dudi?.nama_perusahaan}</p>
              </div>
            </div>
          </div>

          {/* Periode & Status */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Periode & Status</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={formData.tanggal_mulai}
                  onChange={(e) => setFormData({ ...formData, tanggal_mulai: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={formData.tanggal_selesai}
                  onChange={(e) => setFormData({ ...formData, tanggal_selesai: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                >
                  <option value="pending">Pending</option>
                  <option value="berlangsung">Aktif</option>
                  <option value="selesai">Selesai</option>
                  <option value="dibatalkan">Dibatalkan</option>
                </select>
              </div>
            </div>
          </div>

          {/* Penilaian */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Penilaian</h4>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nilai Akhir
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.nilai_akhir}
                onChange={(e) => setFormData({ ...formData, nilai_akhir: e.target.value })}
                placeholder="Hanya bisa diisi jika status selesai"
                disabled={formData.status !== 'selesai'}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none disabled:bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">
                Nilai hanya dapat diisi setelah status magang selesai
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Mengupdate...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}