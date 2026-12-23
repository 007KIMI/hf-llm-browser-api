/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: '/api/:path*', headers: [
      { key: 'Access-Control-Allow-Origin', value: '*' },
      { key: 'Access-Control-Allow-Headers', value: 'Authorization, Content-Type' },
      { key: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' }
    ] }];
  }
};
export default nextConfig;
