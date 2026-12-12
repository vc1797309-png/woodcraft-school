import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { render, headMarkup, applyPageMetadata, lessons, projects, SITE_URL } from '../dist/prerender/prerender.js';

const index = new URL('../dist/public/index.html', import.meta.url);
const template = await readFile(index, 'utf8');
const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error('Prerender root marker is missing');

function renderPage(path) {
  const content = render(path);
  if ((content.match(/<h1(?:\s|>)/g) ?? []).length !== 1) throw new Error(`Expected exactly one H1 for ${path}`);
  let page = applyPageMetadata(template, path);
  const schemaPattern = /<script type="application\/ld\+json">[\s\S]*?<\/script>/;
  const baseSchema = page.match(schemaPattern)?.[0];
  if (!baseSchema) throw new Error(`Base structured data is missing for ${path}`);
  page = page.replace(schemaPattern, '');
  // JSON-LD is valid in the body; keep the large graph after the page so mobile browsers discover the hero first.
  const output = page
    .replace(marker, () => `<div id="root">${content}</div>`)
    .replace('</body>', () => `${baseSchema}${headMarkup(path)}</body>`);
  const firstSchema = output.indexOf('application/ld+json');
  if (firstSchema < output.indexOf('</head>') || firstSchema > output.indexOf('</body>')) {
    throw new Error(`Structured data must be placed in the body for ${path}`);
  }
  return output;
}

const homeHtml = renderPage('/');
const homeTitle = homeHtml.match(/<title>([\s\S]*?)<\/title>/)?.[1];
const homeDescription = homeHtml.match(/<meta name="description" content="([^"]*)"/)?.[1];
if (!homeTitle || homeTitle.length < 50 || homeTitle.length > 60 || !homeDescription || homeDescription.length < 150 || homeDescription.length > 160) {
  throw new Error('Home page metadata is missing or outside recommended search-result lengths');
}
await writeFile(index, homeHtml);
const routes = [
  { path:'/lessons', title:'Уроки столярного дела' },
  { path:'/projects', title:'Проекты для мастерской' },
  { path:'/knowledge', title:'База знаний' },
  { path:'/growth', title:'Куда расти после базового курса столярного дела' },
  ...lessons.map(lesson => ({ path:`/lessons/${lesson.id}`, title:lesson.title })),
  ...projects.map(project => ({ path:`/projects/${project.id}`, title:project.name })),
  { path:'/safety-infographic', title:'Инфографика по безопасности' },
  { path:'/statistics', title:'Отрасль в цифрах' },
];
const seenTitles = new Set([homeTitle]);
const seenDescriptions = new Set([homeDescription]);
for (const route of routes) {
  const html = renderPage(route.path);
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!title || title.length < 50 || title.length > 60 || seenTitles.has(title)) throw new Error(`Missing, short, overlong, or duplicate page title at ${route.path}`);
  if (!description || description.length < 150 || description.length > 160 || seenDescriptions.has(description)) {
    throw new Error(`Missing, overlong, or duplicate page description at ${route.path}`);
  }
  if (canonical !== new URL(route.path, SITE_URL).href) throw new Error(`Canonical URL does not match ${route.path}`);
  seenTitles.add(title);
  seenDescriptions.add(description);
  const target = resolve(new URL('../dist/public/', import.meta.url).pathname, `${route.path.slice(1)}/index.html`);
  await mkdir(resolve(target, '..'), { recursive:true });
  await writeFile(target, html);
}

const sitemapEntries = [
  { path:'/', changefreq:'weekly', priority:'1.0' },
  ...routes.map(route => ({ path:route.path, changefreq:'monthly', priority:'0.7' })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.map(entry => `  <url>\n    <loc>${new URL(entry.path, SITE_URL).href}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`;
await writeFile(new URL('../dist/public/sitemap.xml', import.meta.url), sitemap);
await writeFile(new URL('../public/sitemap.xml', import.meta.url), sitemap);
console.log(`Prerendered ${routes.length + 1} real pages and added them to the sitemap.`);
