import { renderToString } from 'react-dom/server';
import App, { fullLessons, fullProjects, getLessonLevel } from './App';
import { KnowledgeLibrary } from './components/KnowledgeLibrary';
import { ProjectBlueprint } from './components/ProjectBlueprint';
import { ProjectDrawing } from './components/ProjectDrawing';
import { WorkshopReference } from './components/WorkshopReference';
import { WoodSpeciesGuide } from './components/WoodSpeciesGuide';
import { FeedbackForm } from './components/FeedbackForm';
import { WorkshopRoadmap } from './components/WorkshopRoadmap';
import { BeginnerMistakes } from './components/BeginnerMistakes';
import { MaterialNotFound, MaterialPage } from './pages/MaterialPage';
import { SafetyInfographicPage } from './pages/SafetyInfographicPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { buildLearningGraph, serializeStructuredData, SITE_URL } from './lib/structuredData';
import { parseMaterialPath } from './lib/materialRoutes';
import { getMaterialMetadata } from './lib/seoMetadata';
const lessons = fullLessons;
const projects = fullProjects;
export { lessons, projects, getLessonLevel };
export { SITE_URL } from './lib/structuredData';

const prerenderViews = {
  lessons, projects,
  MaterialNotFound, MaterialPage, SafetyInfographicPage, StatisticsPage,
  KnowledgeLibrary, ProjectBlueprint, ProjectDrawing, WorkshopReference, WoodSpeciesGuide, FeedbackForm, WorkshopRoadmap, BeginnerMistakes,
};

// No browser storage is read successfully on the server; the interactive
// client restores the visitor's own settings instead of hydrating defaults.
export function render(path = '/') {
  return renderToString(<App initialPath={path} prerenderViews={prerenderViews}/>);
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function setMeta(html: string, attribute: 'name' | 'property', key: string, content: string) {
  const pattern = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*\\/?>`);
  const tag = `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`;
  if (!pattern.test(html)) throw new Error(`Missing ${attribute} metadata: ${key}`);
  return html.replace(pattern, tag);
}

export function applyPageMetadata(html: string, path = '/') {
  const route = parseMaterialPath(path);
  const baseSchemaPattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  const baseSchemaMatch = html.match(baseSchemaPattern);
  if (!baseSchemaMatch) throw new Error('Base structured data is missing');

  const baseSchema = JSON.parse(baseSchemaMatch[1]) as { '@graph': Array<Record<string, unknown>> };
  for (const node of baseSchema['@graph']) {
    if (node['@type'] !== 'ItemList' || !Array.isArray(node.itemListElement)) continue;
    for (const entry of node.itemListElement as Array<{ item?: { '@id'?: string; url?: string } }>) {
      const id = entry.item?.['@id']?.match(/#lesson-(.+)$/)?.[1];
      if (id && entry.item) entry.item.url = new URL(`/lessons/${id}`, SITE_URL).href;
    }
  }

  if (!route) {
    return html.replace(baseSchemaPattern, `<script type="application/ld+json">${serializeStructuredData(baseSchema)}</script>`);
  }

  const lesson = route.kind === 'lesson' ? lessons.find(item => item.id === route.id) : undefined;
  const project = route.kind === 'project' ? projects.find(item => item.id === route.id) : undefined;
  if (!lesson && !project && route.kind !== 'safety' && route.kind !== 'statistics' && route.kind !== 'section') return html;
  const metadata = getMaterialMetadata(route, lesson, project, lesson ? getLessonLevel(lesson) : undefined);
  const pageUrl = new URL(metadata.url, SITE_URL).href;
  const retainedGraph = baseSchema['@graph'].filter(node => node['@type'] === 'WebSite' || node['@type'] === 'EducationalOrganization');
  const website = retainedGraph.find(node => node['@type'] === 'WebSite');
  if (website) delete website.hasPart;
  for (const node of retainedGraph) {
    if (typeof node['@id'] === 'string' && node['@id'].startsWith('#')) {
      node['@id'] = new URL(node['@id'], SITE_URL).href;
    }
  }
  const pageSchema = { ...baseSchema, '@graph':retainedGraph };

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(metadata.title)}</title>`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeAttribute(pageUrl)}" />`)
    .replace(baseSchemaPattern, `<script type="application/ld+json">${serializeStructuredData(pageSchema)}</script>`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escapeAttribute(pageUrl)}" />`);
  output = setMeta(output, 'name', 'description', metadata.description);
  output = setMeta(output, 'property', 'og:title', metadata.title);
  output = setMeta(output, 'property', 'og:description', metadata.description);
  output = setMeta(output, 'property', 'og:type', 'article');
  output = setMeta(output, 'name', 'twitter:title', metadata.title);
  return setMeta(output, 'name', 'twitter:description', metadata.description);
}

export function headMarkup(path = '/') {
  const route = parseMaterialPath(path);
  const graph = buildLearningGraph(lessons, projects, getLessonLevel, route);
  return `<script id="learning-resources" type="application/ld+json">${serializeStructuredData(graph)}</script>`;
}
