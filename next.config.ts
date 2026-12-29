import type { NextConfig } from "next";

const nextConfig: NextConfig = { env: { FUSS_BUILD_ID: Date.now().toString() } };

export default nextConfig;
