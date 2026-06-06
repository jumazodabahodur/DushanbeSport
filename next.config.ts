import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            // Allow Yandex Maps iframe embeds
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' yandex.ru *.yandex.ru yandex.net *.yandex.net",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: * https:",
              "media-src 'self' blob: *",
              "frame-src 'self' yandex.ru *.yandex.ru yandex.net *.yandex.net",
              "connect-src 'self' *",
              "font-src 'self' data: *",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
