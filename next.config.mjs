/** @type {import('next').NextConfig} */
const nextConfig = {
    /* config options here */
    images: {
        unoptimized: process.env.NODE_ENV === 'development',
        remotePatterns: [
            new URL('https://3iswh1q5zc.ufs.sh/**'),
            {
                protocol: 'https',
                hostname: 'xbkvjqcctgcqjcvehzuq.supabase.co',
                pathname: '/storage/v1/object/public/journal-media/**',
            },
        ],
    },
};

export default nextConfig;
