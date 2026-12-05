import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

// The 3D model is the download the preloader actually waits on and its contents
// never change, so it gets a long TTL. Filenames here are not content-hashed:
// rename the file when you need clients to pick it up before the cache expires.
const MODEL_CACHE = 'public, max-age=2592000, stale-while-revalidate=86400';

// Images are edited in place under the same filename (project screenshots, logos),
// so they stay fresh within a day. Repeat visits inside that window are still
// instant, and after it the stale copy is served while a new one is fetched.
const IMAGE_CACHE = 'public, max-age=86400, stale-while-revalidate=604800';

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  transpilePackages: ['three'],
  poweredByHeader: false,
  images: {
    // AVIF first, WebP as the fallback: the project screenshots and the blog
    // images are large PNGs, and both formats cut them several times over.
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:file(.*\\.glb)',
        headers: [{ key: 'Cache-Control', value: MODEL_CACHE }],
      },
      {
        // Draco decoder for the 3D model (copied from three/examples). It only
        // changes with a three.js upgrade, so it shares the model's long TTL.
        source: '/draco/:path*',
        headers: [{ key: 'Cache-Control', value: MODEL_CACHE }],
      },
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: IMAGE_CACHE }],
      },
      {
        source: '/:file(.*\\.(?:json|svg|png|jpg|jpeg|webp|ico))',
        headers: [{ key: 'Cache-Control', value: IMAGE_CACHE }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
