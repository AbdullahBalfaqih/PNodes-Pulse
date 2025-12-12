import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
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
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
  transpilePackages: ['react-apexcharts', 'apexcharts'],
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NODE_ENV === 'production' 
      ? 'https://your-production-app-url.com' // Replace with your actual production URL
      : 'http://localhost:3000',
    // We can use this to easily toggle between real and mock data.
    // Set to 'false' in development if you want to use mock data for speed.
    NEXT_PUBLIC_USE_REAL_DATA: 'true',
  }
};

export default nextConfig;
