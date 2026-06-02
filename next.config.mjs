import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const apiOrigin = (
  process.env.API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_ORIGIN ||
  "http://bengkelhp-api.test"
).replace(/\/$/, "");
const apiHost = apiOrigin ? new URL(apiOrigin) : null;
const projectRoot = dirname(fileURLToPath(import.meta.url));

const remotePatterns = [];

if (apiHost) {
  remotePatterns.push({
    protocol: apiHost.protocol.replace(":", ""),
    hostname: apiHost.hostname,
    ...(apiHost.port ? { port: apiHost.port } : {}),
  });
}

remotePatterns.push(
  {
    protocol: "http",
    hostname: "bengkelhp.test",
  },
  {
    protocol: "https",
    hostname: "bengkelhp.test",
  },
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["bengkelhp-web.test"],
  turbopack: {
    root: projectRoot,
  },
  images: {
    remotePatterns,
  },
  async rewrites() {
    if (!apiOrigin) return [];

    return [
      {
        source: "/api/posts/:path*",
        destination: `${apiOrigin}/api/posts/:path*`,
      },
      {
        source: "/api/services/:path*",
        destination: `${apiOrigin}/api/services/:path*`,
      },
      {
        source: "/api/settings/:path*",
        destination: `${apiOrigin}/api/settings/:path*`,
      },
      {
        source: "/api/branches/:path*",
        destination: `${apiOrigin}/api/branches/:path*`,
      },
      {
        source: "/api/auth/:path*",
        destination: `${apiOrigin}/api/auth/:path*`,
      },
      {
        source: "/api/login",
        destination: `${apiOrigin}/api/login`,
      },
      {
        source: "/storage/:path*",
        destination: `${apiOrigin}/storage/:path*`,
      },
    ];
  },
};

export default nextConfig;
