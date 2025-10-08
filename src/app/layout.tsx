// app/layout.tsx
import { Toaster } from "sonner";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        {children}
        <Toaster
          position="top-right"
          richColors // <- Ini yang bikin warna otomatis
          closeButton
        />
      </body>
    </html>
  );
}
