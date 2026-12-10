/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
 experimental: {
  agentFeedback: true,
  instantInsights: {
    validationLevel: 'manual-warning',
  },
},
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
