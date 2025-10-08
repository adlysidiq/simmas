// app/pengaturan/layout.tsx
import AppLayout from "@/components/layout/AppLayout"

export default function PengaturanLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AppLayout>{children}</AppLayout>
}