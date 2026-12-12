import { useState } from 'react';
import { ArrowDownToLine, FileText, LockKeyhole, Printer } from 'lucide-react';
import templateData from '../data/practice-templates.json';
import { pointsForProgress, recordTemplateDownload } from '../lib/woodcraftProgress';
import { useWoodcraftProgress } from '../hooks/useWoodcraftProgress';
import './template-library.css';

type PracticeTemplate = {
  id: string;
  title: string;
  description: string;
  format: 'TXT' | 'CSV';
  fileName: string;
  content: string[];
  requiresPoints?: number;
};

const templates = templateData as PracticeTemplate[];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}

export function downloadPracticeTemplate(id: string) {
  const template = templates.find(item => item.id === id);
  if (!template || typeof window === 'undefined') return false;
  const content = template.content.join(template.format === 'CSV' ? '\r\n' : '\n');
  const blob = new Blob([template.format === 'CSV' ? `\uFEFF${content}` : content], {
    type: template.format === 'CSV' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = template.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  recordTemplateDownload(template.id);
  return true;
}

export function TemplateLibrary() {
  const { progress } = useWoodcraftProgress();
  const [printError, setPrintError] = useState('');
  const points = pointsForProgress(progress);

  const printTemplate = (template: PracticeTemplate) => {
    if (typeof window === 'undefined') return;
    const printWindow = window.open('', '_blank', 'width=850,height=1000');
    if (!printWindow) {
      setPrintError('Браузер заблокировал окно печати. Разрешите его или скачайте текстовый файл.');
      return;
    }
    const title = escapeHtml(template.title);
    const lines = template.content.map(line => `<li>${escapeHtml(line)}</li>`).join('');
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title><style>
      @page{size:A4;margin:18mm}body{font:15px/1.6 Arial,sans-serif;color:#283b33;max-width:760px;margin:0 auto}
      h1{font:600 25px/1.2 Georgia,serif;border-bottom:1px solid #b9b2a3;padding-bottom:12px}
      ul{padding-left:22px}li{margin:0 0 10px;white-space:pre-wrap}li:first-child{font-weight:700;list-style:none;margin-left:-22px;margin-bottom:18px}
      .note{margin-top:28px;color:#70756c;font-size:12px}
      @media print{body{max-width:none}}
    </style></head><body><h1>${title}</h1><ul>${lines}</ul><p class="note">Учебный материал мастерской. Проверяйте размеры и безопасность по инструкции к конкретному проекту и инструменту.</p></body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.setTimeout(() => printWindow.print(), 150);
    recordTemplateDownload(template.id);
    setPrintError('');
  };

  return <section className="template-library" id="templates" aria-labelledby="template-library-title" data-testid="template-library">
    <div className="template-library-head">
      <div>
        <span className="section-kicker">Рабочие листы</span>
        <h2 id="template-library-title">Шаблоны для практики</h2>
      </div>
      <p>Скачайте текстовый файл или откройте печатную версию и сохраните её как PDF. Отметки о загрузках остаются в этом браузере.</p>
    </div>
    <div className="template-library-grid">
      {templates.map(template => {
        const requiredPoints = template.requiresPoints ?? 0;
        const unlocked = points >= requiredPoints;
        const alreadyDownloaded = progress.downloadedTemplates.includes(template.id);
        return <article className={`template-card ${unlocked ? '' : 'is-locked'}`} id={`template-${template.id}`} key={template.id} data-testid={`template-${template.id}`}>
          <div className="template-card-top">
            <span className="template-card-icon" aria-hidden="true">{unlocked ? <FileText size={20}/> : <LockKeyhole size={19}/>}</span>
            <span className="template-format">{template.format}</span>
          </div>
          <h3>{template.title}</h3>
          <p>{unlocked ? template.description : `Откроется при ${requiredPoints} баллах. Сейчас: ${points}.`}</p>
          {unlocked
            ? <details className="template-preview">
              <summary>Посмотреть содержимое</summary>
              <ul>{template.content.map((line, index) => <li key={`${template.id}-${index}`}>{line}</li>)}</ul>
            </details>
            : <p className="template-locked-note">Сначала пройдите уроки, выполните задание или сохраните расчёт.</p>}
          {unlocked && <p className="template-reward" aria-live="polite">{alreadyDownloaded ? 'Отмечено в профиле' : 'Скачивание или печать · +15 баллов один раз'}</p>}
          <div className="template-card-actions">
            <button type="button" className="button-outline" disabled={!unlocked} onClick={() => downloadPracticeTemplate(template.id)} data-testid={`download-template-${template.id}`}>
              <ArrowDownToLine size={15} aria-hidden="true"/>Скачать {template.format}
            </button>
            <button type="button" className="button-quiet" disabled={!unlocked} onClick={() => printTemplate(template)} data-testid={`print-template-${template.id}`}>
              <Printer size={15} aria-hidden="true"/>Печать / PDF
            </button>
          </div>
        </article>;
      })}
    </div>
    {printError && <p className="template-print-error" role="status">{printError}</p>}
  </section>;
}
