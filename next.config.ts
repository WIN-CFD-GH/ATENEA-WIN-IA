import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Do not write AGENTS.md / CLAUDE.md into the repo on `next dev`.
  agentRules: false,
  // Forward browser errors and warnings to the dev server terminal.
  logging: {
    browserToTerminal: "warn",
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  outputFileTracingIncludes: {
    "/api/evaluate/atc": [
      "./conocimiento/atc/manuales-procesos/**/*.md",
      "./conocimiento/atc/manuales-procesos/**/*.txt",
    ],
  },
  outputFileTracingExcludes: {
    "*": [
      "./conocimiento/atc/llamadas/**",
      "./**/*.wav",
      "./**/*.docx",
      "./**/*.pdf",
      "./**/*.xlsx",
    ],
  },
};

export default nextConfig;
