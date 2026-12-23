#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://iammozao.github.io/portfolio';
const technologies = readFileSync(new URL('../src/app/data/content/technologies.content.ts', import.meta.url), 'utf8');
const ids = [...technologies.matchAll(/^\s+id: '([a-z0-9-]+)'/gm)].map(([, id]) => id);

const today = new Date().toISOString().slice(0, 10);
const paths = ['/', '/about/', '/projects/', '/technologies/', '/contact/', ...ids.map((id) => `/technologies/${id}/`)];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.info(`sitemap.xml: ${paths.length} URLs`);
