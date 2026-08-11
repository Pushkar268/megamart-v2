/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@megamart/auth", "@megamart/db"],
  output: "standalone", // Required for Azure App Service / Container Apps deployment
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client"],
  },
};

module.exports = nextConfig;
