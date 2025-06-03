import withFlowbiteReact from "flowbite-react/plugin/nextjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000', // Important: specify the port if it's not the default (80 for http, 443 for https)
        pathname: '/media/**', // Or a more specific path if you prefer, e.g., '/media/client-images/**'
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000', // Important: specify the port if it's not the default (80 for http, 443 for https)
        pathname: '/media/**', // Or a more specific path if you prefer, e.g., '/media/client-images/**'
      },
      // You can add other remote patterns here if needed
    ],
  },
  // Other Next.js configurations can go here
};


export default withFlowbiteReact(nextConfig);