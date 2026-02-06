/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbo: {
      root: '/Users/apriori/crowdfunding-protocol/frontend'
    }
  },
  // GitHub Pages deployment configuration
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NODE_ENV === 'production' ? '/crowdfunding-protocol' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/crowdfunding-protocol/' : '',
  images: {
    unoptimized: true, // Required for static export
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ipfs.io',
        port: '',
        pathname: '/ipfs/**',
      },
      {
        protocol: 'https',
        hostname: 'gateway.pinata.cloud',
        port: '',
        pathname: '/ipfs/**',
      },
    ],
  },
  // Enable Web3 support
  webpack: (config) => {
    config.externals.push('pino-pretty', 'lokijs', 'encoding');
    return config;
  },
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  // Environment variables for production
  env: {
    CUSTOM_KEY: 'value',
  },
};

export default nextConfig;