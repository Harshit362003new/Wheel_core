import type { NextConfig } from "next";
import path from "path";

// Sibling ../Core also has package-lock.json; Next otherwise picks Wheel/ as workspace root
// and fails to resolve tailwindcss from core-web/node_modules.
const projectRoot = path.join(__dirname);

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  outputFileTracingRoot: projectRoot,
};

export default nextConfig;
