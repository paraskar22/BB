
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
    // Using the default loader, which is generally fine.
    // If specific loader configurations were causing issues with `fill`,
    // they would be adjusted here. For now, default is assumed to be fine.
  },
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://1941-2601-84-8b01-21f0-9991-aca8-2ba6-211c.ngrok-free.app/api',
  }
};

export default nextConfig;

