import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, rgb } from 'pdf-lib';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = path.join(root, 'src', 'data');
const output = path.join(root, 'public', 'project-schemes');
const fontPath = process.env.PDF_FONT_PATH || '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const fontBytes = readFileSync(fontPath);
const projects = JSON.parse(readFileSync(path.join(source, 'project-catalog.json'), 'utf8'));
const details = JSON.parse(readFileSync(path.join(source, 'project-details.json'), 'utf8'));
const guides = JSON.parse(readFileSync(path.join(source, 'project-guides.json'), 'utf8'));

mkdirSync(output, { recursive: true });

function wrapText(text, font, size, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

function writeWrapped(page, text, x, y, { font, size, maxWidth, color, lineHeight = size + 4 }) {
  for (const line of wrapText(text, font, size, maxWidth)) {
    page.drawText(line, { x, y, font, size, color });
    y -= lineHeight;
  }
  return y;
}

function drawRule(page, y) {
  page.drawLine({ start: { x: 42, y }, end: { x: 553, y }, thickness: 0.7, color: rgb(0.78, 0.77, 0.72) });
}

async function createProjectPdf(project) {
  const full = { ...project, ...details[project.id] };
  const blueprint = full.blueprint ?? guides.fallbackBlueprints[project.id];
  if (!blueprint?.cutList?.length) throw new Error(`Project ${project.id} has no cut list for its downloadable PDF.`);

  const document = await PDFDocument.create();
  document.registerFontkit(fontkit);
  const font = await document.embedFont(fontBytes, { subset: true });
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  let page = document.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 44;
  const ink = rgb(0.18, 0.25, 0.2);
  const muted = rgb(0.36, 0.39, 0.35);
  const accent = rgb(0.22, 0.39, 0.31);
  const light = rgb(0.92, 0.91, 0.87);

  page.drawText(full.number ?? 'ПРОЕКТ', { x: 42, y, font, size: 8, color: muted });
  y -= 22;
  y = writeWrapped(page, full.name, 42, y, { font, size: 17, maxWidth: 510, color: ink, lineHeight: 21 });
  y -= 4;
  y = writeWrapped(page, full.desc ?? '', 42, y, { font, size: 9, maxWidth: 510, color: muted, lineHeight: 13 });
  y -= 8;
  page.drawText(`Сложность: ${full.level ?? '—'}     Активная работа: ${full.time ?? '—'}`, { x: 42, y, font, size: 8, color: accent });
  y -= 20;
  drawRule(page, y);
  y -= 20;
  page.drawText('СХЕМА ГАБАРИТОВ · НЕ В МАСШТАБЕ', { x: 42, y, font, size: 8, color: muted });
  y -= 14;

  const sourceWidth = Number(blueprint.width) || 400;
  const sourceHeight = Number(blueprint.height) || 300;
  const sourceDepth = Number(blueprint.depth ?? blueprint.height) || 300;
  const topOfViews = y;
  const views = [
    { label:'Спереди', width:sourceWidth, height:sourceHeight },
    { label:'Сверху', width:sourceWidth, height:sourceDepth },
    { label:'Сбоку', width:sourceDepth, height:sourceHeight },
  ];
  for (const [index, view] of views.entries()) {
    const panelX = 42 + index * 171;
    const maxWidth = 142;
    const maxHeight = 66;
    const scale = Math.min(maxWidth / view.width, maxHeight / view.height);
    const rectWidth = Math.max(10, view.width * scale);
    const rectHeight = Math.max(10, view.height * scale);
    const rectX = panelX + (maxWidth - rectWidth) / 2;
    const rectY = topOfViews - 89 + (maxHeight - rectHeight) / 2;
    page.drawText(view.label, { x:panelX + 3, y:topOfViews - 13, font, size:7.5, color:muted });
    page.drawRectangle({ x:rectX, y:rectY, width:rectWidth, height:rectHeight, borderColor:accent, borderWidth:1.2, color:light });
    page.drawText(`${view.width} × ${view.height} мм`, { x:panelX + 3, y:topOfViews - 103, font, size:7, color:accent });
  }
  y = topOfViews - 119;
  if (blueprint.caption) y = writeWrapped(page, blueprint.caption, 42, y, { font, size: 8, maxWidth: 510, color: muted });
  y -= 10;
  drawRule(page, y);
  y -= 18;
  page.drawText('РАСКРОЙ И КРЕПЁЖ', { x: 42, y, font, size: 8, color: accent });
  y -= 15;

  for (const [index, row] of blueprint.cutList.entries()) {
    const lines = wrapText(`${index + 1}. ${row}`, font, 8, 510);
    if (y - lines.length * 12 < 78) {
      page = document.addPage([pageWidth, pageHeight]);
      y = pageHeight - 44;
      page.drawText(`${full.name} · ПРОДОЛЖЕНИЕ РАСКРОЯ`, { x: 42, y, font, size: 10, color: accent });
      y -= 24;
    }
    y = writeWrapped(page, `${index + 1}. ${row}`, 42, y, { font, size: 8, maxWidth: 510, color: ink, lineHeight: 12 });
    y -= 2;
  }

  if (blueprint.notes?.length) {
    if (y < 125) {
      page = document.addPage([pageWidth, pageHeight]);
      y = pageHeight - 44;
    } else y -= 8;
    drawRule(page, y);
    y -= 18;
    page.drawText('КОНТРОЛЬНЫЕ ЗАМЕТКИ', { x: 42, y, font, size: 8, color: accent });
    y -= 14;
    for (const note of blueprint.notes) {
      y = writeWrapped(page, `• ${note}`, 42, y, { font, size: 7.5, maxWidth: 510, color: muted, lineHeight: 10 });
      y -= 2;
    }
  }

  page.drawText('Проверьте размеры по фактическому материалу и сухой сборке. Учебная схема не является сертифицированным проектом.', {
    x: 42, y: 34, font, size: 7, color: muted, maxWidth: 510,
  });
  const bytes = await document.save();
  writeFileSync(path.join(output, `${project.id}.pdf`), bytes);
}

for (const project of projects) await createProjectPdf(project);
console.log(`Generated ${projects.length} project scheme PDFs in public/project-schemes.`);
