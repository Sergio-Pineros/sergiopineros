import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    root: __dirname,
  },
  compiler: {
    styledComponents: true,
  },
  async rewrites() {
    return [
      { source: "/infi", destination: "/fieldwork/infi.html" },
      { source: "/constellation", destination: "/fieldwork/constellation.html" },
      { source: "/openart", destination: "/openart/index.html" },
      { source: "/openart/", destination: "/openart/index.html" },
    ];
  },
};

export default nextConfig;
