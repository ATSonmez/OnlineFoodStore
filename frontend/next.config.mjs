/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: [
            "www.milkglasshome.com",
            "www.tasteofhome.com",
            "www.foodandwine.com",
            "nawon.com.vn",
            "images.prismic.io",
            "png.pngtree.com",
            "res.cloudinary.com",
        ]
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
};

export default nextConfig;
