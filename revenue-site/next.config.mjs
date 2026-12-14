/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Give slow build machines more time to pre-render pages
  staticPageGenerationTimeout: 300,
};

export default nextConfig;
