/** @type {import('next').NextConfig} */
const apiServerOrigin = (
  process.env.API_SERVER_ORIGIN || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${apiServerOrigin}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
