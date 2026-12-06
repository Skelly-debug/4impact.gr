/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
    workerThreads: false,
    cpus: 1
    },
    images: {
        domains: ['placehold.co'],
      },
    async redirects() {
      return [
        { source: '/home', destination: '/', statusCode: 301 },
        { source: '/about', destination: '/about/who-we-are', statusCode: 301 },
      ];
    },
};

export default nextConfig;
