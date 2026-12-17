import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents (PPR) deshabilitado para el MVP: renderizado dinámico
  // estándar, más simple de razonar con cookies()/sesiones. Ver docs/ADR/0002.
  cacheComponents: false,
  partialPrefetching: false,
  typedRoutes: true,
  // Cabeceras de seguridad base. Ver docs/SECURITY_POLICY.md.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
