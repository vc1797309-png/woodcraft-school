export function ProjectDrawing({ kind }: { kind: string }) {
  if (kind === 'shelf') return <svg viewBox="0 0 190 80" fill="none" aria-hidden="true"><path d="M42 16v51M148 16v51M42 28h106M42 49h106M42 67h106" stroke="currentColor" strokeWidth="4"/><path d="M50 20h26v8H50zm43 19h39v8H93z" fill="currentColor" opacity=".55"/></svg>;
  if (kind === 'box') return <svg viewBox="0 0 190 80" fill="none" aria-hidden="true"><path d="m50 27 44-17 47 17-46 17-45-17Z" stroke="currentColor" strokeWidth="3"/><path d="M50 27v31l45 17V44m46-17v31L95 75" stroke="currentColor" strokeWidth="3"/><path d="m72 19 46 17M73 36v25" stroke="currentColor" strokeWidth="1.5" opacity=".6"/></svg>;
  return <svg viewBox="0 0 190 80" fill="none" aria-hidden="true"><path d="M42 49h106l-11 18H54L42 49Z" stroke="currentColor" strokeWidth="3"/><path d="m54 49 8-25h65l21 25M62 24l-9-9h57l17 9M73 49V33h40v16" stroke="currentColor" strokeWidth="3"/><path d="m83 15 9-7 9 7" stroke="currentColor" strokeWidth="2"/></svg>;
}
