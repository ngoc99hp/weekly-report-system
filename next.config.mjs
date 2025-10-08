/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable experimental features if needed
  experimental: {
    serverActions: true,
  },
  // API routes timeout (for large Excel exports)
  api: {
    responseLimit: false,
  },
  // Suppress hydration warnings in development
  reactStrictMode: true,
};

export default nextConfig;
