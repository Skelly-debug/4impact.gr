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
        { source: '/home', destination: '/', permanent: true },
      ];
    },
};

export default nextConfig;
