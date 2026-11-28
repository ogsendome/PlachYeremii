/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: false,
  serverExternalPackages: ["unpdf", "mammoth", "jszip"],
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
};
export default nextConfig;
