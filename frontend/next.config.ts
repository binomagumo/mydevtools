import type { NextConfig } from "next";

function getApiInternalUrl(): string {
  return (process.env.API_INTERNAL_URL ?? "http://localhost:5183").replace(
    /\/$/,
    "",
  );
}

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["curlconverter", "quicktype-core"],
  async rewrites() {
    const apiUrl = getApiInternalUrl();
    return [
      {
        source: "/api-proxy/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      {
        key: "Content-Security-Policy",
        value:
          "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.google-analytics.com; font-src 'self' data:; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
      },
    ];

    return [{ source: "/(.*)", headers }];
  },
};

export default nextConfig;
