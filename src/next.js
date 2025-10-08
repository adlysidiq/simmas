// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Konfigurasi untuk handle file upload
  experimental: {
    // Enable Server Actions jika diperlukan
    serverActions: {
      bodySizeLimit: '2mb', // Batas ukuran file upload
    },
  },
  
  // Konfigurasi image domains jika menggunakan next/image
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/uploads/**',
      },
    ],
  },
}

module.exports = nextConfig