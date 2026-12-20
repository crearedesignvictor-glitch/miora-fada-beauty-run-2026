import { defineConfig } from 'vite';

function resolveSiteUrl() {
  const raw =
    process.env.VITE_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    process.env.APP_URL ||
    '';

  if (!raw) return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function vercelOpenGraphPlugin() {
  return {
    name: 'vercel-og-url',
    transformIndexHtml(html) {
      const siteUrl = resolveSiteUrl();
      if (!siteUrl) return html;

      let result = html.replace(
        /(<meta\s+(?:property="(?:og:image|og:image:secure_url)"|name="twitter:image")\s+content=")(\/[^"]+)(")/g,
        `$1${siteUrl}$2$3`
      );

      if (!/property="og:url"/.test(result)) {
        result = result.replace(
          /<meta\s+property="og:title"/,
          `<meta property="og:url" content="${siteUrl}/">\n<link rel="canonical" href="${siteUrl}/">\n<meta property="og:title"`
        );
      }

      return result;
    },
  };
}

export default defineConfig({
  base: '/',
  publicDir: 'public',
  plugins: [vercelOpenGraphPlugin()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: false,
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
  },
});
