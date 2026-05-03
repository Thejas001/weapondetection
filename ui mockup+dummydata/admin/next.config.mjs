/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  typescript: { ignoreBuildErrors: true },
  async rewrites() {
    return [{
      source: '/api/:path*',
      destination: 'http://127.0.0.1:5000/:path*'
    }]
  }
}
export default nextConfig