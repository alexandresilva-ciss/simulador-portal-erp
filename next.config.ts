import type { NextConfig } from "next";

const config: NextConfig = {
  outputFileTracingIncludes: { "/": ["./simulador/**"], "/entrar": ["./simulador/**"] },
  poweredByHeader: false,
};

export default config;
