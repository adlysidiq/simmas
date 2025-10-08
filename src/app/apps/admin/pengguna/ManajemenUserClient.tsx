// app/apps/admin/pengguna/ManajemenUserClient.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
  UserPlus,
  Filter,
  Edit,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

// --- Types ---
interface User {
  id: string;
  nama: string;
  email: string;
  role: string;
  verified: boolean;
  createdAt: string;
}

interface UserData {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// --- Form Data Type ---
interface FormData {
  nama: string;
  email: string;
  role: string;
  password?: string;
  confirmPassword?: string;
  verified: string;
}

// --- Modal Component ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

function Modal({ isOpen, onClose, title, description, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      ></div>
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
            {description && (
              <p className="text-sm text-gray-500 mt-1">{description}</p>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

// --- Utility Functions ---
const getRoleBadgeStyle = (role: string) => {
  switch (role.toLowerCase()) {
    case "admin":
      return "bg-purple-100 text-purple-700 border border-purple-200";
    case "guru":
      return "bg-blue-100 text-blue-700 border border-blue-200";
    case "siswa":
      return "bg-cyan-100 text-cyan-700 border border-cyan-200";
    default:
      return "bg-gray-100 text-gray-700 border border-gray-200";
  }
};

const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
};

const getAvatarColor = (id: string) => {
  const colors = [
    "bg-cyan-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-green-500",
  ];
  const index = parseInt(id.split("-")[0] || "0", 16) % colors.length;
  return colors[index];
};

interface ManajemenUserClientProps {
  initialData: UserData;
  initialPage: number;
  initialLimit: number;
  initialSearch: string;
  initialRoleFilter: string;
}

export default function ManajemenUserClient({
  initialData,
  initialPage,
  initialLimit,
  initialSearch,
  initialRoleFilter,
}: ManajemenUserClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State untuk data
  const [data, setData] = useState<UserData>(initialData);
  const [isLoading, setIsLoading] = useState(false);

  // State untuk modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Form States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    nama: "",
    email: "",
    role: "",
    password: "",
    confirmPassword: "",
    verified: "Unverified",
  });

  // State untuk pagination dan search
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [search, setSearch] = useState(initialSearch);
  const [roleFilter, setRoleFilter] = useState(initialRoleFilter);
  const [searchInput, setSearchInput] = useState(initialSearch);

  // Update URL ketika state berubah
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (page > 1) params.set("page", page.toString());
    else params.delete("page");

    if (limit !== 10) params.set("limit", limit.toString());
    else params.delete("limit");

    if (search) params.set("search", search);
    else params.delete("search");

    if (roleFilter !== "Semua Role") params.set("role", roleFilter);
    else params.delete("role");

    router.replace(`?${params.toString()}`, { scroll: false });
  }, [page, limit, search, roleFilter, router, searchParams]);

  // Refresh data ketika URL berubah
  // Ganti useEffect yang ada dengan ini:
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: search,
          role: roleFilter !== "Semua Role" ? roleFilter : "",
        });

        const res = await fetch(`/api/auth/users?${params}`, {
          cache: "no-store",
        });

        if (res.ok) {
          const newData = await res.json();
          setData(newData);
        } else {
          console.error("Failed to fetch user data:", res.status);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [page, limit, search, roleFilter]);
  const handleSuccess = () => {
    // Refresh data setelah berhasil tambah/edit/hapus user
    const fetchUpdatedData = async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search: search,
        role: roleFilter !== "Semua Role" ? roleFilter : "",
      });

      const res = await fetch(`/api/auth/users?${params}`, {
        cache: "no-store",
      });

      if (res.ok) {
        const newData = await res.json();
        setData(newData);
      }
    };

    fetchUpdatedData();
    setIsModalOpen(false);
    setEditModalOpen(false);
    setDeleteModalOpen(false);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setFormData({
      nama: user.nama,
      email: user.email,
      role: user.role,
      verified: user.verified ? "Verified" : "Unverified",
    });
    setEditModalOpen(true);
  };

  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setDeleteModalOpen(true);
  };

  const handleAddUser = async () => {
    if (formData.password !== formData.confirmPassword) {
      toast.error("Password tidak cocok!");
      return;
    }

    try {
      const res = await fetch("/api/auth/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: formData.nama,
          email: formData.email,
          role: formData.role,
          password: formData.password,
          verified: formData.verified === "Verified",
        }),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setIsModalOpen(false);
        setFormData({
          nama: "",
          email: "",
          role: "",
          password: "",
          confirmPassword: "",
          verified: "Unverified",
        });
        handleSuccess();
        toast.success("User berhasil ditambahkan");
      } else {
        toast.error(result.error || "Gagal menambahkan user");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Terjadi kesalahan saat menambahkan user");
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    try {
      const res = await fetch(`/api/auth/users?id=${selectedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: formData.nama,
          email: formData.email,
          role: formData.role,
          verified: formData.verified === "Verified",
        }),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setEditModalOpen(false);
        handleSuccess();
        toast.success("User berhasil diupdate");
      } else {
        toast.error(result.error || "Gagal mengupdate user");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Terjadi kesalahan saat mengupdate user");
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      const res = await fetch(`/api/auth/users?id=${selectedUser.id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setDeleteModalOpen(false);
        handleSuccess();
        toast.success("User berhasil dihapus");
      } else {
        toast.error(result.error || "Gagal menghapus user");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Terjadi kesalahan saat menghapus user");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-6 flex justify-center items-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen User</h1>
        </div>

        {/* Main Card */}
        <Card className="shadow-lg border-0">
          <CardContent className="p-6">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <UserPlus className="text-cyan-600" size={20} />
                <h2 className="text-lg font-semibold text-gray-900">
                  Daftar User
                </h2>
              </div>
              <Button
                onClick={() => {
                  setFormData({
                    nama: "",
                    email: "",
                    role: "",
                    password: "",
                    confirmPassword: "",
                    verified: "Unverified",
                  });
                  setIsModalOpen(true);
                }}
                className="bg-cyan-500 hover:bg-cyan-600 text-white"
              >
                <UserPlus size={16} className="mr-2" />
                Tambah User
              </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setPage(1);
                      setSearch(searchInput);
                    }
                  }}
                  placeholder="Cari nama"
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Filter size={16} className="text-gray-500" />
                <select
                  value={roleFilter}
                  onChange={(e) => {
                    setPage(1);
                    setRoleFilter(e.target.value);
                  }}
                  className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                >
                  <option>Semua Role</option>
                  <option>Admin</option>
                  <option>Guru</option>
                  <option>Siswa</option>
                </select>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span>Tampilkan:</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    setPage(1);
                    setLimit(Number(e.target.value));
                  }}
                  className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                </select>
                <span>entri</span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                      User
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                      Email & Verifikasi
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                      Role
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                      Terdaftar
                    </th>
                    <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.users.length > 0 ? (
                    data.users.map((user) => (
                      <tr
                        key={user.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${getAvatarColor(
                                user.id
                              )}`}
                            >
                              {getInitials(user.nama)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {user.nama}
                              </p>
                              <p className="text-xs text-gray-500">
                                ID: {user.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2 mb-1">
                            <Mail size={14} className="text-gray-400" />
                            <p className="text-sm text-gray-700">
                              {user.email}
                            </p>
                          </div>
                          {user.verified && (
                            <div className="flex items-center space-x-1">
                              <CheckCircle2
                                size={14}
                                className="text-green-500"
                              />
                              <span className="text-xs text-green-600 font-medium">
                                Verified
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getRoleBadgeStyle(
                              user.role
                            )}`}
                          >
                            <ShieldCheck size={12} className="mr-1" />
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-700">
                            {new Date(user.createdAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-center space-x-2">
                            <button
                              onClick={() => handleEdit(user)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Hapus"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center">
                        <div className="text-gray-500">
                          <UserPlus className="mx-auto h-12 w-12 mb-2 opacity-50" />
                          <p>Tidak ada data user</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center text-sm text-gray-600 pt-6 border-t border-gray-200 mt-6">
              <p>
                Menampilkan{" "}
                {data.users.length > 0
                  ? (data.pagination.page - 1) * data.pagination.limit + 1
                  : 0}{" "}
                sampai{" "}
                {Math.min(
                  data.pagination.page * data.pagination.limit,
                  data.pagination.total
                )}{" "}
                dari {data.pagination.total} entri
              </p>
              <div className="flex space-x-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === 1}
                  onClick={() => setPage(1)}
                >
                  <ChevronsLeft size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === 1}
                  onClick={() => setPage(data.pagination.page - 1)}
                >
                  <ChevronLeft size={16} />
                </Button>
                {Array.from({ length: data.pagination.totalPages }, (_, i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={
                      data.pagination.page === i + 1 ? "default" : "outline"
                    }
                    onClick={() => setPage(i + 1)}
                    className={
                      data.pagination.page === i + 1
                        ? "bg-cyan-500 hover:bg-cyan-600 text-white"
                        : ""
                    }
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === data.pagination.totalPages}
                  onClick={() => setPage(data.pagination.page + 1)}
                >
                  <ChevronRight size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.pagination.page === data.pagination.totalPages}
                  onClick={() => setPage(data.pagination.totalPages)}
                >
                  <ChevronsRight size={16} />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add User Modal - Tambahkan di sini */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tambah User Baru"
        description="Buat akun user baru"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={formData.nama}
              onChange={(e) =>
                setFormData({ ...formData, nama: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Konfirmasi Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            >
              <option value="">Pilih Role</option>
              <option value="Siswa">Siswa</option>
              <option value="Guru">Guru</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Verification
            </label>
            <select
              value={formData.verified}
              onChange={(e) =>
                setFormData({ ...formData, verified: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            >
              <option value="Unverified">Unverified</option>
              <option value="Verified">Verified</option>
            </select>
          </div>

          <div className="flex space-x-2 pt-4">
            <Button
              onClick={() => setIsModalOpen(false)}
              variant="outline"
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              onClick={handleAddUser}
              className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white"
            >
              Tambah User
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit User"
        description="Update informasi user"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={formData.nama}
              onChange={(e) =>
                setFormData({ ...formData, nama: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            >
              <option value="Siswa">Siswa</option>
              <option value="Guru">Guru</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Verification
            </label>
            <select
              value={formData.verified}
              onChange={(e) =>
                setFormData({ ...formData, verified: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            >
              <option value="Unverified">Unverified</option>
              <option value="Verified">Verified</option>
            </select>
          </div>

          <div className="flex space-x-2 pt-4">
            <Button
              onClick={() => setEditModalOpen(false)}
              variant="outline"
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              onClick={handleUpdateUser}
              className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white"
            >
              Update
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete User Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Hapus User"
      >
        {selectedUser && (
          <div>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus user{" "}
              <strong>{selectedUser.nama}</strong>? Tindakan ini tidak dapat
              dibatalkan.
            </p>
            <div className="flex space-x-2">
              <Button
                onClick={() => setDeleteModalOpen(false)}
                variant="outline"
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                onClick={handleDeleteUser}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                Hapus
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
