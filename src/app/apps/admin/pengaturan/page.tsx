// app/pengaturan/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import { 
  Edit2, 
  Eye, 
  FileText, 
  File, 
  Save, 
  X, 
  Upload, 
  Info, 
  Image, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  User, 
  Hash,
  Building,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

interface SchoolData {
  id: string | null;
  logo: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  principal: string;
  npsn: string;
  updatedAt: string | null;
}

export default function SchoolSettings() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [schoolData, setSchoolData] = useState<SchoolData>({
    id: null,
    logo: "",
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    principal: "",
    npsn: "",
    updatedAt: null,
  });

  const [editData, setEditData] = useState<SchoolData>({ ...schoolData });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data saat komponen dimount
  useEffect(() => {
    fetchSchoolSettings();
  }, []);

  const fetchSchoolSettings = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/auth/pengaturan");
      const result = await response.json();

      if (response.ok) {
        if (result.data) {
          setSchoolData(result.data);
          setEditData(result.data);
          setLogoPreview(result.data.logo || "");
        }
      } else {
        console.error("Error:", result.error);
        toast.error("Gagal memuat data pengaturan sekolah");
      }
    } catch (error) {
      console.error("Error fetching school settings:", error);
      toast.error("Gagal memuat data pengaturan sekolah");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditData({ ...schoolData });
    setLogoPreview(schoolData.logo || "");
    setLogoFile(null);
    setErrors({});
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({ ...schoolData });
    setLogoPreview(schoolData.logo || "");
    setLogoFile(null);
    setErrors({});
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error saat user mengetik
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validasi ukuran (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          logo: "Ukuran file maksimal 2MB",
        }));
        return;
      }

      // Validasi tipe file
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          logo: "Format file harus JPG, PNG, atau WebP",
        }));
        return;
      }

      setLogoFile(file);

      // Preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Clear error
      setErrors((prev) => ({
        ...prev,
        logo: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!editData.name.trim()) {
      newErrors.name = "Nama sekolah wajib diisi";
    }

    if (!editData.address.trim()) {
      newErrors.address = "Alamat wajib diisi";
    }

    if (!editData.npsn.trim()) {
      newErrors.npsn = "NPSN wajib diisi";
    } else if (!/^\d{8}$/.test(editData.npsn)) {
      newErrors.npsn = "NPSN harus berupa 8 digit angka";
    }

    if (editData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.email)) {
      newErrors.email = "Format email tidak valid";
    }

    if (editData.phone && !/^[0-9\-\+\(\)\s]+$/.test(editData.phone)) {
      newErrors.phone = "Format telepon tidak valid";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error("Mohon perbaiki kesalahan pada form");
      return;
    }

    try {
      setIsSaving(true);

      const formData = new FormData();
      formData.append("nama_sekolah", editData.name);
      formData.append("alamat", editData.address);
      formData.append("telepon", editData.phone || "");
      formData.append("email", editData.email || "");
      formData.append("website", editData.website || "");
      formData.append("kepala_sekolah", editData.principal || "");
      formData.append("npsn", editData.npsn);

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const response = await fetch("/api/auth/pengaturan", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setSchoolData(result.data);
        setEditData(result.data);
        setLogoPreview(result.data.logo || "");
        setLogoFile(null);
        setIsEditing(false);
        toast.success(result.message || "Data berhasil disimpan");
      } else {
        toast.error(result.error || "Gagal menyimpan data");
      }
    } catch (error) {
      console.error("Error saving school settings:", error);
      toast.error("Terjadi kesalahan saat menyimpan data");
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-cyan-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  const displayData = isEditing ? editData : schoolData;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Pengaturan Sekolah
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - School Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-700 flex items-center">
                <Info className="text-blue-500 mr-2" size={20} />
                Informasi Sekolah
              </h2>
              {!isEditing ? (
                <button
                  onClick={handleEdit}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-md flex items-center text-sm transition-colors"
                >
                  <Edit2 size={16} className="mr-1" />
                  Edit
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleCancel}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md flex items-center text-sm transition-colors"
                    disabled={isSaving}
                  >
                    <X size={16} className="mr-1" />
                    Batal
                  </button>
                  <button
                    onClick={handleSave}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md flex items-center text-sm transition-colors disabled:opacity-50"
                    disabled={isSaving}
                  >
                    <Save size={16} className="mr-1" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              )}
            </div>

            {/* Logo Section */}
            <div className="mb-6">
              <label className="text-sm text-gray-600 mb-2 block flex items-center">
                <Image className="mr-2" size={16} />
                Logo Sekolah
              </label>
              {isEditing ? (
                <div className="space-y-2">
                  <div className="flex items-start space-x-4">
                    <div className="w-20 h-20 bg-gray-100 rounded border border-gray-200 flex items-center justify-center overflow-hidden">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">Logo</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleLogoChange}
                        className="hidden"
                        id="logo-upload"
                      />
                      <label
                        htmlFor="logo-upload"
                        className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md cursor-pointer text-sm transition-colors"
                      >
                        <Upload size={16} className="mr-2" />
                        Pilih File
                      </label>
                      <p className="text-xs text-gray-500 mt-2">
                        Format: JPG, PNG, WebP (Max: 2MB)
                      </p>
                    </div>
                  </div>
                  {errors.logo && (
                    <p className="text-xs text-red-600">{errors.logo}</p>
                  )}
                </div>
              ) : (
                <div className="w-20 h-20 bg-gray-100 rounded border border-gray-200 flex items-center justify-center overflow-hidden">
                  {displayData.logo ? (
                    <img
                      src={displayData.logo}
                      alt="Logo Sekolah"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">
                      Belum ada logo
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* School Name */}
            <div className="mb-6">
              <label className="text-sm text-gray-600 mb-2 block flex items-center">
                <Building className="mr-2" size={16} />
                Nama Sekolah/Instansi{" "}
                <span className="text-red-500 ml-1">*</span>
              </label>
              {isEditing ? (
                <>
                  <input
                    type="text"
                    name="name"
                    value={editData.name}
                    onChange={handleChange}
                    className={`w-full p-2 border rounded-md text-sm ${
                      errors.name ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="Contoh: SMK Negeri 1 Surabaya"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                  )}
                </>
              ) : (
                <div className="text-gray-800">{displayData.name || "-"}</div>
              )}
            </div>

            {/* Address */}
            <div className="mb-6">
              <label className="text-sm text-gray-600 mb-2 block flex items-center">
                <MapPin className="mr-2" size={16} />
                Alamat Lengkap <span className="text-red-500 ml-1">*</span>
              </label>
              {isEditing ? (
                <>
                  <textarea
                    name="address"
                    value={editData.address}
                    onChange={handleChange}
                    className={`w-full p-3 border rounded-md text-sm resize-none ${
                      errors.address ? "border-red-500" : "border-gray-200"
                    }`}
                    rows={3}
                    placeholder="Alamat lengkap sekolah"
                  />
                  {errors.address && (
                    <p className="text-xs text-red-600 mt-1">{errors.address}</p>
                  )}
                </>
              ) : (
                <div className="text-gray-800 whitespace-pre-line">
                  {displayData.address || "-"}
                </div>
              )}
            </div>

            {/* Phone and Email */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-sm text-gray-600 mb-2 block flex items-center">
                  <Phone className="mr-2" size={16} />
                  Telepon
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      name="phone"
                      value={editData.phone}
                      onChange={handleChange}
                      className={`w-full p-2 border rounded-md text-sm ${
                        errors.phone ? "border-red-500" : "border-gray-200"
                      }`}
                      placeholder="031-1234567"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                    )}
                  </>
                ) : (
                  <div className="text-gray-800">
                    {displayData.phone || "-"}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-2 block flex items-center">
                  <Mail className="mr-2" size={16} />
                  Email
                </label>
                {isEditing ? (
                  <>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      onChange={handleChange}
                      className={`w-full p-2 border rounded-md text-sm ${
                        errors.email ? "border-red-500" : "border-gray-200"
                      }`}
                      placeholder="info@sekolah.sch.id"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                    )}
                  </>
                ) : (
                  <div className="text-gray-800">
                    {displayData.email || "-"}
                  </div>
                )}
              </div>
            </div>

            {/* Website */}
            <div className="mb-6">
              <label className="text-sm text-gray-600 mb-2 block flex items-center">
                <Globe className="mr-2" size={16} />
                Website
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="website"
                  value={editData.website}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-200 rounded-md text-sm"
                  placeholder="www.sekolah.sch.id"
                />
              ) : (
                <div className="text-gray-800">
                  {displayData.website || "-"}
                </div>
              )}
            </div>

            {/* Principal */}
            <div className="mb-6">
              <label className="text-sm text-gray-600 mb-2 block flex items-center">
                <User className="mr-2" size={16} />
                Kepala Sekolah
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="principal"
                  value={editData.principal}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-200 rounded-md text-sm"
                  placeholder="Nama kepala sekolah"
                />
              ) : (
                <div className="text-gray-800">
                  {displayData.principal || "-"}
                </div>
              )}
            </div>

            {/* NPSN */}
            <div className="mb-4">
              <label className="text-sm text-gray-600 mb-2 block flex items-center">
                <Hash className="mr-2" size={16} />
                NPSN (Nomor Pokok Sekolah Nasional){" "}
                <span className="text-red-500 ml-1">*</span>
              </label>
              {isEditing ? (
                <>
                  <input
                    type="text"
                    name="npsn"
                    value={editData.npsn}
                    onChange={handleChange}
                    className={`w-full p-2 border rounded-md text-sm ${
                      errors.npsn ? "border-red-500" : "border-gray-200"
                    }`}
                    placeholder="8 digit angka"
                    maxLength={8}
                  />
                  {errors.npsn && (
                    <p className="text-xs text-red-600 mt-1">{errors.npsn}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    NPSN adalah kode unik 8 digit untuk setiap sekolah
                  </p>
                </>
              ) : (
                <div className="text-gray-800">{displayData.npsn || "-"}</div>
              )}
            </div>

            <div className="text-xs text-gray-400 mt-4">
              Terakhir diperbarui: {formatDate(displayData.updatedAt)}
            </div>
          </div>

          {/* Right Column - Preview and Documents */}
          <div className="space-y-6">
            {/* Preview Display */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-700 flex items-center mb-4">
                <Eye className="text-green-500 mr-2" size={20} />
                Preview Tampilan
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Pratinjau bagaimana informasi sekolah akan ditampilkan
              </p>

              {/* Dashboard Header Preview */}
              <div className="border border-gray-200 rounded-lg p-4 mb-4">
                <div className="text-xs text-gray-500 mb-3 flex items-center">
                  <FileText size={14} className="mr-1" />
                  Dashboard Header
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-100 rounded mr-3 flex items-center justify-center overflow-hidden">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-gray-400">Logo</span>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">
                      {displayData.name || "Nama Sekolah"}
                    </div>
                    <div className="text-xs text-blue-500">
                      Sistem Informasi Magang
                    </div>
                  </div>
                </div>
              </div>

              {/* Certificate Header Preview */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500 mb-3 flex items-center">
                  <FileText size={14} className="mr-1" />
                  Header Rapor/Sertifikat
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded mx-auto mb-2 flex items-center justify-center overflow-hidden">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-gray-400">Logo</span>
                    )}
                  </div>
                  <div className="font-bold text-gray-800">
                    {displayData.name || "Nama Sekolah"}
                  </div>
                  <div className="text-xs text-gray-600 mb-1">
                    {displayData.address || "Alamat Sekolah"}
                  </div>
                  <div className="text-xs text-gray-500 mb-1">
                    Telp: {displayData.phone || "-"} | Email:{" "}
                    {displayData.email || "-"}
                  </div>
                  <div className="text-xs text-gray-500">
                    Web: {displayData.website || "-"}
                  </div>
                  <div className="mt-4 font-bold text-gray-800">
                    SERTIFIKAT MAGANG
                  </div>
                </div>
              </div>
            </div>

            {/* Print Document */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-700 flex items-center mb-4">
                <File className="text-purple-500 mr-2" size={20} />
                Dokumen Cetak
              </h2>

              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-gray-100 rounded mr-3 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-gray-400">Logo</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800 mb-1">
                      {displayData.name || "Nama Sekolah"}
                    </div>
                    <div className="text-xs text-gray-600 space-y-1">
                      <div className="flex items-center">
                        <MapPin size={12} className="mr-1 flex-shrink-0" />
                        {displayData.address || "Alamat Sekolah"}
                      </div>
                      <div className="flex items-center">
                        <Phone size={12} className="mr-1 flex-shrink-0" />
                        {displayData.phone || "-"}
                      </div>
                      <div className="flex items-center">
                        <Mail size={12} className="mr-1 flex-shrink-0" />
                        {displayData.email || "-"}
                      </div>
                      <div className="mt-2 flex items-center">
                        <User size={12} className="mr-1 flex-shrink-0" />
                        Kepala Sekolah: {displayData.principal || "-"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Informasi Penggunaan:
                </h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-start">
                    <FileText
                      className="text-blue-500 mr-2 flex-shrink-0 mt-0.5"
                      size={16}
                    />
                    <div>
                      <span className="font-medium">Dashboard:</span> Logo dan
                      nama sekolah ditampilkan di header navigasi
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FileText
                      className="text-blue-500 mr-2 flex-shrink-0 mt-0.5"
                      size={16}
                    />
                    <div>
                      <span className="font-medium">Rapor/Sertifikat:</span>{" "}
                      Informasi lengkap sebagai kop dokumen resmi
                    </div>
                  </div>
                  <div className="flex items-start">
                    <File
                      className="text-blue-500 mr-2 flex-shrink-0 mt-0.5"
                      size={16}
                    />
                    <div>
                      <span className="font-medium">Dokumen Cetak:</span>{" "}
                      Footer atau header pada laporan yang dicetak
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}