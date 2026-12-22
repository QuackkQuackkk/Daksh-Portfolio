import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'generate-sitemap',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          const rawUrl =
            process.env.VITE_SITE_URL ||
            (process.env.VERCEL_PROJECT_PRODUCTION_URL
              ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
              : '') ||
            process.env.APP_URL ||
            'https://daksh-portfolio.vercel.app';
          const siteUrl = rawUrl.replace(/\/+$/, '');
          const lastmod = new Date().toISOString().slice(0, 10);

          const escapeXml = (value: string): string =>
            value
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&apos;');

          interface ParsedWork {
            id: string;
            title: string;
            featured: boolean;
            image?: string;
          }

          const parseWorksFromSource = (): ParsedWork[] => {
            const dataPath = path.resolve(__dirname, 'src/data/portfolioData.ts');
            if (!fs.existsSync(dataPath)) {
              return [];
            }
            const source = fs.readFileSync(dataPath, 'utf8');
            const marker = 'export const ALL_WORKS';
            const startIdx = source.indexOf(marker);
            if (startIdx === -1) {
              return [];
            }
            const arraySection = source.slice(startIdx);
            const works: ParsedWork[] = [];
            const entryRegex = /\{\s*id:\s*'([^']+)'[\s\S]*?title:\s*'([^']+)'[\s\S]*?featured:\s*(true|false)([\s\S]*?)\},/g;
            let match: RegExpExecArray | null;
            while ((match = entryRegex.exec(arraySection)) !== null) {
              const [, id, title, featuredStr, rest] = match;
              const imgMatch = rest.match(/image:\s*'([^']+)'/);
              works.push({
                id,
                title,
                featured: featuredStr === 'true',
                image: imgMatch ? imgMatch[1] : undefined,
              });
            }
            return works;
          };

          const pages = [
            {path: '/', changefreq: 'weekly', priority: '1.0'},
            {path: '/about', changefreq: 'monthly', priority: '0.9'},
            {path: '/work', changefreq: 'weekly', priority: '0.9'},
            {path: '/skills', changefreq: 'monthly', priority: '0.8'},
            {path: '/journey', changefreq: 'monthly', priority: '0.8'},
            {path: '/next', changefreq: 'monthly', priority: '0.7'},
            {path: '/contact', changefreq: 'monthly', priority: '0.8'},
          ];

          const works = parseWorksFromSource();
          const worksWithImages = works.filter((w) => Boolean(w.image));

          const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${escapeXml(`${siteUrl}/sitemap-pages.xml`)}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${escapeXml(`${siteUrl}/sitemap-projects.xml`)}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${escapeXml(`${siteUrl}/sitemap-images.xml`)}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
</sitemapindex>
`;

          const pagesSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (page) => `  <url>
    <loc>${escapeXml(`${siteUrl}${page.path}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

          const projectsSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${works
  .map((work) => {
    const priority = work.image ? '0.8' : work.featured ? '0.7' : '0.6';
    return `  <url>
    <loc>${escapeXml(`${siteUrl}/work/${work.id}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;
  })
  .join('\n')}
</urlset>
`;

          const imagesSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
  <url>
    <loc>${escapeXml(`${siteUrl}/work`)}</loc>
    <lastmod>${lastmod}</lastmod>
${worksWithImages
  .map(
    (work) => `    <image:image>
      <image:loc>${escapeXml(`${siteUrl}${work.image}`)}</image:loc>
      <image:title>${escapeXml(work.title)}</image:title>
    </image:image>`
  )
  .join('\n')}
  </url>
</urlset>
`;

          const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
Sitemap: ${siteUrl}/sitemap-pages.xml
Sitemap: ${siteUrl}/sitemap-projects.xml
Sitemap: ${siteUrl}/sitemap-images.xml
`;

          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapIndexXml, 'utf8');
          fs.writeFileSync(path.join(distDir, 'sitemap-pages.xml'), pagesSitemapXml, 'utf8');
          fs.writeFileSync(path.join(distDir, 'sitemap-projects.xml'), projectsSitemapXml, 'utf8');
          fs.writeFileSync(path.join(distDir, 'sitemap-images.xml'), imagesSitemapXml, 'utf8');
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

          const distHtmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(distHtmlPath) && siteUrl !== 'https://daksh-portfolio.vercel.app') {
            const html = fs.readFileSync(distHtmlPath, 'utf8');
            fs.writeFileSync(
              distHtmlPath,
              html.replaceAll('https://daksh-portfolio.vercel.app', siteUrl),
              'utf8'
            );
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
