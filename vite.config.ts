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
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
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
          const distDir = path.resolve(import.meta.dirname, 'dist');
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
            year: string;
            context: string;
            role: string;
            description: string;
            featured: boolean;
            image?: string;
          }

          const parseWorksFromSource = (): ParsedWork[] => {
            const dataPath = path.resolve(import.meta.dirname, 'src/data/portfolioData.ts');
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
            const entryRegex = /\{\s*id:\s*'([^']+)'([\s\S]*?)visual:\s*\{[\s\S]*?\},?\s*\}/g;
            let match: RegExpExecArray | null;
            while ((match = entryRegex.exec(arraySection)) !== null) {
              const [, id, body] = match;
              const readField = (key: string): string => {
                const m = body.match(new RegExp(`${key}:\\s*'([^']*)'`));
                return m ? m[1] : '';
              };
              const featuredMatch = body.match(/featured:\s*(true|false)/);
              const imgMatch = body.match(/image:\s*'([^']+)'/);
              works.push({
                id,
                title: readField('title') || id,
                year: readField('year'),
                context: readField('context'),
                role: readField('role'),
                description: readField('description'),
                featured: featuredMatch ? featuredMatch[1] === 'true' : false,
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
          const worksWithoutImages = works.filter((w) => !w.image);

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
${worksWithoutImages
  .map((work) => {
    const priority = work.featured ? '0.7' : '0.6';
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
${worksWithImages
  .map(
    (work) => `  <url>
    <loc>${escapeXml(`${siteUrl}/work/${work.id}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <image:image>
      <image:loc>${escapeXml(`${siteUrl}${work.image}`)}</image:loc>
      <image:title>${escapeXml(work.title)}</image:title>
    </image:image>
  </url>`
  )
  .join('\n')}
</urlset>
`;

          const robotsTxt = `User-agent: *
Allow: /
Disallow: /_pages/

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
          if (!fs.existsSync(distHtmlPath)) {
            return;
          }

          const baseHtml = fs
            .readFileSync(distHtmlPath, 'utf8')
            .replaceAll('https://daksh-portfolio.vercel.app', siteUrl);
          fs.writeFileSync(distHtmlPath, baseHtml, 'utf8');

          const defaultImage = `${siteUrl}/src/assets/images/work_grasse_matinee_1797875837276.jpg`;
          const navHtml = `<nav aria-label="Portfolio sections">
          <a href="/">Home</a>
          <a href="/about">01 Who I Am</a>
          <a href="/work">02 My Work</a>
          <a href="/skills">03 What I Do</a>
          <a href="/journey">04 My Journey</a>
          <a href="/next">05 What&apos;s Next</a>
          <a href="/contact">06 Contact</a>
        </nav>`;
          const allWorksListHtml = `<ul>
${works
  .map(
    (w) =>
      `            <li><a href="/work/${escapeXml(w.id)}">${escapeXml(w.title)}${w.year ? ` (${escapeXml(w.year)})` : ''}</a> — ${escapeXml(w.description)}</li>`
  )
  .join('\n')}
          </ul>`;

          const fitMetaDescription = (base: string, suffix: string): string => {
            const clean = base.replace(/\s+/g, ' ').trim();
            if (clean.length >= 125 && clean.length <= 158) {
              return clean;
            }
            if (clean.length > 158) {
              const cut = clean.slice(0, 155);
              return `${cut.slice(0, cut.lastIndexOf(' '))}...`;
            }
            const combined = `${clean} ${suffix}`.replace(/\s+/g, ' ').trim();
            if (combined.length <= 158) {
              return combined;
            }
            const cut = combined.slice(0, 155);
            return `${cut.slice(0, cut.lastIndexOf(' '))}...`;
          };

          const buildBreadcrumb = (items: Array<{name: string; path: string}>) => ({
            '@type': 'BreadcrumbList',
            itemListElement: items.map((item, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: item.name,
              item: `${siteUrl}${item.path}`,
            })),
          });

          const buildRouteHtml = (route: {
            routePath: string;
            title: string;
            description: string;
            heading: string;
            bodyHtml: string;
            image?: string;
            imageAlt?: string;
            jsonLd?: Record<string, unknown>;
          }): string => {
            const canonicalUrl = `${siteUrl}${route.routePath}`;
            const imageUrl = route.image ? `${siteUrl}${route.image}` : defaultImage;
            const imageAlt = route.imageAlt || route.title;
            let html = baseHtml;
            html = html.replace(
              /<title>[\s\S]*?<\/title>/,
              `<title>${escapeXml(route.title)}</title>`
            );
            html = html.replace(
              /<link rel="canonical" href="[^"]*"\s*\/?>/,
              `<link rel="canonical" href="${escapeXml(canonicalUrl)}" />`
            );
            html = html.replace(
              /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
              `<meta name="description" content="${escapeXml(route.description)}" />`
            );
            html = html.replace(
              /<meta property="og:url" content="[^"]*"\s*\/?>/,
              `<meta property="og:url" content="${escapeXml(canonicalUrl)}" />`
            );
            html = html.replace(
              /<meta property="og:title" content="[^"]*"\s*\/?>/,
              `<meta property="og:title" content="${escapeXml(route.title)}" />`
            );
            html = html.replace(
              /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:description" content="${escapeXml(route.description)}" />`
            );
            html = html.replace(
              /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:image" content="${escapeXml(imageUrl)}" />`
            );
            html = html.replace(
              /<meta property="og:image:alt" content="[^"]*"\s*\/?>/,
              `<meta property="og:image:alt" content="${escapeXml(imageAlt)}" />`
            );
            html = html.replace(
              /<meta name="twitter:url" content="[^"]*"\s*\/?>/,
              `<meta name="twitter:url" content="${escapeXml(canonicalUrl)}" />`
            );
            html = html.replace(
              /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
              `<meta name="twitter:title" content="${escapeXml(route.title)}" />`
            );
            html = html.replace(
              /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
              `<meta name="twitter:description" content="${escapeXml(route.description)}" />`
            );
            html = html.replace(
              /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
              `<meta name="twitter:image" content="${escapeXml(imageUrl)}" />`
            );
            html = html.replace(
              /<meta name="twitter:image:alt" content="[^"]*"\s*\/?>/,
              `<meta name="twitter:image:alt" content="${escapeXml(imageAlt)}" />`
            );
            if (route.jsonLd) {
              const jsonLdText = JSON.stringify(route.jsonLd, null, 2).replace(/<\//g, '<\\/');
              html = html.replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${jsonLdText}\n    </script>`
              );
            }
            html = html.replace(
              /<div id="root">[\s\S]*?<\/div>/,
              `<div id="root">
      <header>
        <h1>${escapeXml(route.heading)}</h1>
        <p>${escapeXml(route.description)}</p>
        ${navHtml}
      </header>
      <main>
        ${route.bodyHtml}
      </main>
    </div>`
            );
            return html;
          };

          const staticPages = [
            {
              file: 'about.html',
              routePath: '/about',
              title: 'Who I Am — Daksh Portfolio',
              description:
                'Learn about Gaspard Courrier, a Paris-based 2D and 3D motion designer with 6 years of broadcast branding, animation, and creative coding experience.',
              heading: '01 Who I Am — Gaspard Courrier',
              bodyHtml: `<section>
          <h2>Visuals and movement to tell stories</h2>
          <p>Hey! I&apos;m Gaspard, a creative motion designer with 6 years of professional experience. I also have a real programming background, equally at home designing, keyframing and coding. Technique always stays in service of the idea: creativity comes first, everything else exists to make it real. Having grown up between France, Australia, Indonesia and Russia, I feel at home in any culture.</p>
          <p>Explore the full <a href="/work">portfolio of 23 works</a>, review my <a href="/skills">skills and tools</a>, follow <a href="/journey">my journey</a>, or return to the <a href="/">homepage</a>.</p>
        </section>`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'ProfilePage',
                    name: 'Who I Am — Daksh Portfolio',
                    url: `${siteUrl}/about`,
                    mainEntity: {
                      '@type': 'Person',
                      name: 'Gaspard Courrier',
                      jobTitle: 'Motion Designer',
                      url: `${siteUrl}/`,
                    },
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: 'Who I Am', path: '/about'},
                  ]),
                ],
              },
            },
            {
              file: 'work.html',
              routePath: '/work',
              title: 'My Work — Daksh Portfolio',
              description:
                'Browse all 23 personal, broadcast, and commercial motion design projects by Gaspard Courrier, including TV idents, title sequences, and 3D films.',
              heading: '02 My Work — Selected Motion Design Archive',
              bodyHtml: `<section>
          <h2>All 23 Projects</h2>
          <p>Personal films, national broadcast branding packages, station idents, title sequences, and commercial campaigns.</p>
          ${allWorksListHtml}
          <p><a href="/">Back to Home</a> · <a href="/contact">Get in touch</a></p>
        </section>`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'CollectionPage',
                    name: 'My Work — Daksh Portfolio',
                    url: `${siteUrl}/work`,
                    description:
                      'Archive of 23 personal, broadcast, and commercial motion design projects by Gaspard Courrier.',
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: 'My Work', path: '/work'},
                  ]),
                ],
              },
            },
            {
              file: 'skills.html',
              routePath: '/skills',
              title: 'What I Do — Daksh Portfolio',
              description:
                'Creative thinking, 2D and 3D motion design, and technical fluency in C, Java, JavaScript, After Effects, Cinema 4D, Houdini, and Cavalry.',
              heading: '03 What I Do — Skills & Tools',
              bodyHtml: `<section>
          <h2>Creative Thinking</h2>
          <p>Ideas first. The right answer to the brief, not just a pretty one. Branding, title sequences, and design concepts for major TV brands.</p>
          <h2>Motion Design</h2>
          <p>2D and 3D animation, graphics, illustration, layout, and full 3D built to survive live air using AE, C4D, Houdini, Cavalry, Unreal, Redshift, Arnold, and Rive.</p>
          <h2>Technical Fluency</h2>
          <p>Writing C, Java, JavaScript, and TouchDesigner every day to automate designs and streamline client workflows.</p>
          <p><a href="/work">See the work</a> · <a href="/">Back to Home</a></p>
        </section>`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'WebPage',
                    name: 'What I Do — Daksh Portfolio',
                    url: `${siteUrl}/skills`,
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: 'What I Do', path: '/skills'},
                  ]),
                ],
              },
            },
            {
              file: 'journey.html',
              routePath: '/journey',
              title: 'My Journey — Daksh Portfolio',
              description:
                'Career path from programming studies at Epitech and 42, a gap year in New Zealand, LISAA Paris, to broadcast motion design at Gedeon.',
              heading: '04 My Journey — Background & Experience',
              bodyHtml: `<section>
          <h2>Code — Epitech / 42</h2>
          <p>Started in programming at Epitech then 42, building a self-taught foundation in software engineering.</p>
          <h2>New Zealand — Gap Year</h2>
          <p>A one-year working holiday visa that clarified the creative direction ahead.</p>
          <h2>Motion Design — LISAA, Paris</h2>
          <p>Bachelor&apos;s in graphic &amp; motion design followed by a master&apos;s in art direction for animated media at LISAA Paris.</p>
          <h2>Gedeon, Paris — 2020 to Now</h2>
          <p>Broadcast design internship, work-study master&apos;s, freelance, and permanent contract creating on-air identities for major television networks.</p>
          <p><a href="/next">What&apos;s next</a> · <a href="/contact">Contact</a> · <a href="/">Back to Home</a></p>
        </section>`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'WebPage',
                    name: 'My Journey — Daksh Portfolio',
                    url: `${siteUrl}/journey`,
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: 'My Journey', path: '/journey'},
                  ]),
                ],
              },
            },
            {
              file: 'next.html',
              routePath: '/next',
              title: "What's Next — Daksh Portfolio",
              description:
                'Discover what comes next for Gaspard Courrier: shaping creative concepts, art direction, and motion systems that build the idea—not just move.',
              heading: "05 What's Next — Creative Direction Vision",
              bodyHtml: `<section>
          <h2>Build the idea, not just make it move.</h2>
          <p>I&apos;m after more than design and motion. I want to shape the concept and find the most coherent, fitting answer to a problem—combining creative vision, broadcast craft, and technical fluency.</p>
          <p><a href="/contact">Say hello</a> · <a href="/work">Explore work</a> · <a href="/">Back to Home</a></p>
        </section>`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'WebPage',
                    name: "What's Next — Daksh Portfolio",
                    url: `${siteUrl}/next`,
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: "What's Next", path: '/next'},
                  ]),
                ],
              },
            },
            {
              file: 'contact.html',
              routePath: '/contact',
              title: 'Contact — Daksh Portfolio',
              description:
                'Get in touch with Gaspard Courrier in Paris for motion design, broadcast branding, art direction, and creative coding collaborations worldwide.',
              heading: "06 Contact — Let's Get to Work",
              bodyHtml: `<section>
          <h2>Availability &amp; Links</h2>
          <p>Currently in a full-time contract, but open to opportunities.</p>
          <p>Follow <a href="https://instagram.com/gaspard.courrier" rel="noopener noreferrer">@gaspard.courrier on Instagram</a>, browse <a href="/work">all 23 projects</a>, or return to the <a href="/">homepage</a>.</p>
        </section>`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'ContactPage',
                    name: 'Contact — Daksh Portfolio',
                    url: `${siteUrl}/contact`,
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: 'Contact', path: '/contact'},
                  ]),
                ],
              },
            },
          ];

          const pagesOutDir = path.join(distDir, '_pages');
          const workOutDir = path.join(pagesOutDir, 'work');
          fs.mkdirSync(workOutDir, {recursive: true});

          for (const page of staticPages) {
            fs.writeFileSync(path.join(pagesOutDir, page.file), buildRouteHtml(page), 'utf8');
          }

          for (let i = 0; i < works.length; i++) {
            const w = works[i];
            const prev = works[(i - 1 + works.length) % works.length];
            const next = works[(i + 1) % works.length];
            const metaDescription = fitMetaDescription(
              w.description || `${w.title} (${w.year}) — ${w.context} motion design project.`,
              `${w.context}${w.year ? ` (${w.year})` : ''} by Gaspard Courrier. Role: ${w.role}. Explore the full motion design portfolio.`
            );
            const html = buildRouteHtml({
              routePath: `/work/${w.id}`,
              title: `${w.title} — Daksh Portfolio`,
              description: metaDescription,
              heading: w.title,
              image: w.image,
              imageAlt: `${w.title} — motion design project`,
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'CreativeWork',
                    name: w.title,
                    description: metaDescription,
                    url: `${siteUrl}/work/${w.id}`,
                    image: w.image ? `${siteUrl}${w.image}` : defaultImage,
                    dateCreated: w.year || undefined,
                    genre: w.context || 'Motion Design',
                    creator: {
                      '@type': 'Person',
                      name: 'Gaspard Courrier',
                      url: `${siteUrl}/`,
                    },
                  },
                  buildBreadcrumb([
                    {name: 'Home', path: '/'},
                    {name: 'My Work', path: '/work'},
                    {name: w.title, path: `/work/${w.id}`},
                  ]),
                ],
              },
              bodyHtml: `<article>
          <h2>${escapeXml(w.title)}${w.year ? ` (${escapeXml(w.year)})` : ''}</h2>
          <p>${escapeXml(w.description)}</p>
          <p><strong>Context:</strong> ${escapeXml(w.context)} · <strong>Role:</strong> ${escapeXml(w.role)}</p>
          <p>
            <a href="/work/${escapeXml(prev.id)}">Previous: ${escapeXml(prev.title)}</a> ·
            <a href="/work">All 23 Works</a> ·
            <a href="/work/${escapeXml(next.id)}">Next: ${escapeXml(next.title)}</a> ·
            <a href="/">Home</a>
          </p>
        </article>`,
            });
            fs.writeFileSync(path.join(workOutDir, `${w.id}.html`), html, 'utf8');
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
        '@': path.resolve(import.meta.dirname, '.'),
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
