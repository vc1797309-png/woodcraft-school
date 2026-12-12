import { useEffect, useRef } from 'react';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import './lesson-mistakes.css';

export function LessonMistakes({ items, desktopOpen = true }: {
  items?: string[];
  desktopOpen?: boolean;
}) {
  const disclosureRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!desktopOpen) return;
    const media = window.matchMedia('(min-width: 761px)');
    if (disclosureRef.current) disclosureRef.current.open = media.matches;
  }, [desktopOpen]);

  if (!items?.length) return null;

  return <details ref={disclosureRef} className="lesson-mistakes">
    <summary>
      <AlertTriangle size={15} aria-hidden="true"/>
      <span>Чего избегать</span>
      <ChevronDown className="lesson-mistakes-chevron" size={15} aria-hidden="true"/>
    </summary>
    <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
  </details>;
}
