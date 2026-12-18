import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Every page in this tool is per-user and per-request (Cloudflare Access auth),
// so Cache Components (which also requires the Node.js runtime) stays off for
// Cloudflare Workers compatibility.
const nextConfig: NextConfig = {
  cacheComponents: false,
  partialPrefetching: false,
  // 一度見た画面（ギャラリー・詳細）は30秒間クライアントのキャッシュを再利用し、
  // リンクで行き来するたびにDBの重い集計を走らせない。保存後は router.refresh() でキャッシュを捨てる。
  experimental: { staleTimes: { dynamic: 30 } },
  serverExternalPackages: ["@libsql/client"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Exposes Cloudflare bindings (R2, Workers AI) to `next dev`.
initOpenNextCloudflareForDev();
