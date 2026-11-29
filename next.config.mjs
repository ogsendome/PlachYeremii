/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: false,
  serverExternalPackages: ["unpdf", "mammoth", "jszip", "playwright-core"],
  outputFileTracingIncludes: { "/api/assignments/*/attempt": ["./node_modules/pyodide/*"] },
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
};
export default nextConfig;
