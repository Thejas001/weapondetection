/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: process.cwd()
  },
  async rewrites() {
    return [{
      source: '/api/:path*',
      destination: 'http://localhost:5000/api/:path*'
    }]
  }
}
export default nextConfig
