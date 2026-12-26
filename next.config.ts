import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80, 88],
    minimumCacheTTL: 2_592_000,
    remotePatterns: [
      { protocol: "https", hostname: "smartvalue.biz", pathname: "/wp-content/uploads/**" },
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ],
    }];
  },
  // Addresses that exist on the WordPress site and have a different home here.
  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: false });
    return [
      to("/shop", "/products"),
      to("/cart", "/products"),
      to("/checkout", "/products"),
      to("/my-account", "https://smartoffice.svl.biz/SmartOffice/Account/Login?returnUrl=%2FSmartOffice"),
      to("/smart-opportunity/recognition-and-rewards", "/smart-opportunity/rewards-and-recognition"),
      to("/smart-opportunity/recognition-and-rewards-2", "/smart-opportunity/rewards-and-recognition"),
      to("/category/achievers", "/achievers"),
      to("/product/nourish-noni-gold-500ml", "/product/nourish-noni-gold-plus"),
      to("/product/nourish-noni-premium-plus-500ml", "/product/nourish-noni-premium-plus"),
      to("/car-achievement/page/:n", "/car-achievement"),
      to("/category/blog", "/blog"),
      to("/album_gallery/:path*", "/events"),
      to("/achievement_videos/:path*", "/car-achievement"),
      { source: "/", has: [{ type: "query", key: "s", value: "(?<q>.*)" }], destination: "/search?q=:q", permanent: false },
    ];
  },
};

export default config;
