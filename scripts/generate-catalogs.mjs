import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = process.cwd();
process.env.PORT ??= '5173';
process.env.BASE_PATH ??= '/';
async function writeIfChanged(path, content) {
  try {
    if (await readFile(path, 'utf8') === content) return;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await writeFile(path, content, 'utf8');
}
const projectWoodSpecies = JSON.parse(await readFile(resolve(root, 'src/data/project-wood-species.json'), 'utf8'));
const validWoodSpeciesIds = new Set(['pine', 'spruce', 'larch', 'birch', 'oak', 'ash', 'beech', 'alder', 'maple', 'linden', 'walnut', 'cherry', 'elm', 'aspen', 'fir', 'cedar', 'hornbeam', 'apple', 'rowan', 'karelian_birch']);
const server = await createServer({
  configFile: resolve(root, 'vite.config.ts'),
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { fullLessons, fullProjects } = await server.ssrLoadModule('/src/App.tsx');
  const { lessonLinks, projectLinks } = await server.ssrLoadModule('/src/data/links.ts');
  const lessonSummaryKeys = new Set(['id', 'category', 'title', 'summary', 'duration', 'level', 'whenToUse', 'typicalMistakes', 'relatedProjects']);
  const projectSummaryKeys = new Set(['id', 'number', 'name', 'desc', 'hint', 'time', 'tools', 'lessonId', 'level', 'requiredTools', 'optionalTools', 'blueprint', 'requiredLessons', 'woodSpeciesIds']);
  const lessonIds = new Set(fullLessons.map(lesson => lesson.id));
  const projectIds = new Set(fullProjects.map(project => project.id));
  if (Object.keys(projectWoodSpecies).length !== fullProjects.length
    || fullProjects.some(project => !Array.isArray(projectWoodSpecies[project.id]))) {
    throw new Error('Every project must have an explicit wood-species ID list.');
  }
  for (const [projectId, speciesIds] of Object.entries(projectWoodSpecies)) {
    if (!projectIds.has(projectId)) throw new Error(`Wood species refer to unknown project ${projectId}.`);
    if (speciesIds.some(id => !validWoodSpeciesIds.has(id))) {
      throw new Error(`Project ${projectId} refers to an unknown wood-species ID.`);
    }
  }
  const lessonCatalog = fullLessons.map(lesson => ({
    ...Object.fromEntries(Object.entries(lesson).filter(([key]) => lessonSummaryKeys.has(key))),
    relatedProjects: lessonLinks[lesson.id]?.projectIds ?? [],
  }));
  const lessonDetails = Object.fromEntries(fullLessons.map(lesson => [lesson.id, Object.fromEntries(
    Object.entries(lesson).filter(([key]) => !lessonSummaryKeys.has(key)),
  )]));
  const projectCatalog = fullProjects.map(project => ({
    ...Object.fromEntries(Object.entries(project).filter(([key]) => projectSummaryKeys.has(key))),
    requiredLessons: projectLinks[project.id]?.lessonIds ?? [],
    woodSpeciesIds: projectWoodSpecies[project.id],
  }));
  const projectDetails = Object.fromEntries(fullProjects.map(project => [project.id, Object.fromEntries(
    Object.entries(project).filter(([key]) => !projectSummaryKeys.has(key)),
  )]));
  if (lessonCatalog.length !== fullLessons.length || new Set(lessonCatalog.map(item => item.id)).size !== fullLessons.length) {
    throw new Error('Lesson catalog contains missing or duplicate IDs.');
  }
  if (projectCatalog.length !== fullProjects.length || new Set(projectCatalog.map(item => item.id)).size !== fullProjects.length) {
    throw new Error('Project catalog contains missing or duplicate IDs.');
  }
  for (const lesson of lessonCatalog) {
    for (const id of lesson.relatedProjects) {
      if (!projectIds.has(id)) throw new Error(`Lesson ${lesson.id} refers to unknown project ${id}.`);
    }
  }
  for (const project of projectCatalog) {
    for (const id of project.requiredLessons) {
      if (!lessonIds.has(id)) throw new Error(`Project ${project.id} refers to unknown lesson ${id}.`);
    }
  }

  const output = [
    ['lesson-catalog.json', lessonCatalog],
    ['lesson-details.json', lessonDetails],
    ['project-catalog.json', projectCatalog],
    ['project-details.json', projectDetails],
  ];
  const dataDir = resolve(root, 'src/data');
  await mkdir(dataDir, { recursive: true });
  for (const [filename, data] of output) {
    await writeIfChanged(resolve(dataDir, filename), `${JSON.stringify(data, null, 2)}\n`);
  }
  console.log(`Generated compact catalogs for ${lessonCatalog.length} lessons and ${projectCatalog.length} projects.`);
} finally {
  await server.close();
}
