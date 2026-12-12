import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { printWithBodyClass } from '../lib/printing';
import { recordTemplateDownload } from '../lib/woodcraftProgress';
import './printable-checklist.css';

const checklistItems = [
  'Заготовка надёжно зафиксирована.',
  'Защитные очки надеты.',
  'Защита дыхания подобрана для материала и операции.',
  'Рукава убраны, украшения сняты.',
  'Инструмент исправен, оснастка закреплена.',
  'Рабочая зона хорошо освещена и свободна.',
  'Я не спешу и знаю следующий шаг.',
];

export function ChecklistPrintButton({ kind = 'safety', items = checklistItems }: {
  kind?:'safety' | 'workshop';
  items?:string[];
} = {}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const title = kind === 'workshop' ? 'Итоговый чек-лист готовности мастерской' : 'Чек-лист перед началом работы';
  const buttonText = kind === 'workshop' ? 'Печатать чек-лист мастерской' : 'Скачать чек-лист';
  const printSheet = <section className="print-checklist-sheet" data-testid={`print-checklist-sheet-${kind}`}>
    <h1>{title}</h1>
    <ul>
      {items.map((item, index) => <li key={`${index}-${item}`}><span className="print-checklist-box" aria-hidden="true"/> <span>{item}</span></li>)}
    </ul>
    <div className="print-checklist-signature">
      <span>Дата: __________________</span>
      <span>Подпись: __________________________</span>
    </div>
  </section>;

  return <>
    <button
      type="button"
      className="button-outline checklist-print-button"
      aria-label={kind === 'workshop' ? 'Распечатать итоговый чек-лист готовности мастерской или сохранить в PDF' : 'Скачать чек-лист перед началом работы через печать или сохранение в PDF'}
      onClick={() => {
        printWithBodyClass('printing-checklist');
        recordTemplateDownload(`checklist-${kind}`);
      }}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3v12m0 0 5-5m-5 5-5-5"/>
        <path d="M5 17v4h14v-4"/>
      </svg>
      {buttonText}
    </button>
    {mounted && typeof document !== 'undefined' ? createPortal(printSheet, document.body) : null}
  </>;
}
