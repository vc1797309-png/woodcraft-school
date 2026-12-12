export type MaterialRoute =
  | { kind: 'section'; id: 'lessons' | 'projects' | 'knowledge' | 'growth' }
  | { kind: 'lesson'; id: string }
  | { kind: 'project'; id: string }
  | { kind: 'statistics'; id: 'woodworking' }
  | { kind: 'safety'; id: 'infographic' };

export function lessonPath(id: string): string {
  return `/lessons/${encodeURIComponent(id)}`;
}

export function projectPath(id: string): string {
  return `/projects/${encodeURIComponent(id)}`;
}

export function parseMaterialPath(pathname: string): MaterialRoute | null {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const section = /^\/(lessons|projects|knowledge|growth)\/?$/.exec(path);
  if (section) return { kind: 'section', id: section[1] as 'lessons' | 'projects' | 'knowledge' | 'growth' };
  if (/^\/statistics\/?$/.test(path)) return { kind: 'statistics', id: 'woodworking' };
  if (/^\/safety-infographic\/?$/.test(path)) return { kind: 'safety', id: 'infographic' };
  const match = /^\/(lessons|projects)\/([a-z0-9_-]+)\/?$/.exec(path);
  if (!match) return null;
  return { kind: match[1] === 'lessons' ? 'lesson' : 'project', id: match[2] };
}
