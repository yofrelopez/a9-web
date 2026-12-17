import type { NextConfig } from "next";
import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: `/${process.env.CLOUDINARY_NAME}/**`,
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },

  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin/collections/news',
        permanent: false,
      },
      {
        source: '/api/radio-stream',
        destination: 'https://panel.foxradios.com:8100/radioantena9',
        permanent: false,
      },
    ]
  },
};

export default withPayload(nextConfig)
