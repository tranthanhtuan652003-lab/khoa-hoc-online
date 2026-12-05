/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["mssql"],
  outputFileTracingIncludes: { "/": ["./templates/**"], "/khoa-hoc/[code]": ["./templates/**"], "/lo-trinh": ["./templates/**"] },
};
export default nextConfig;
