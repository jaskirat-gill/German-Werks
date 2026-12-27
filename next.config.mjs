import { withPayload } from "@payloadcms/next/withPayload";

const serverUrl = process.env.PAYLOAD_PUBLIC_SERVER_URL
  ? new URL(process.env.PAYLOAD_PUBLIC_SERVER_URL)
  : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "http", hostname: "localhost", pathname: "/**" },
      ...(serverUrl
        ? [
            {
              protocol: serverUrl.protocol.replace(":", ""),
              hostname: serverUrl.hostname,
              ...(serverUrl.port ? { port: serverUrl.port } : {}),
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
  // Product links that were renamed after going live.
  redirects: async () => [
    {
      source: "/product/gls63s-amg-2019-3-inch-catless-downpipes-4-0l-m177-2",
      destination: "/product/gls63-amg-2021-2026-3-inch-downpipes-4-0l-m177-2",
      permanent: true,
    },
  ],
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      ".cjs": [".cts", ".cjs"],
      ".js": [".ts", ".tsx", ".js", ".jsx"],
      ".mjs": [".mts", ".mjs"],
    };
    return webpackConfig;
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
