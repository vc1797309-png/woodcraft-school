import { Printer } from 'lucide-react';
import { printWithBodyClass } from '../lib/printing';
import './lesson-print.css';

export function LessonPrintButton() {
  return <button
    type="button"
    className="button-outline lesson-print-button"
    aria-label="Распечатать урок или сохранить его в PDF"
    onClick={() => printWithBodyClass('printing-lesson')}
  >
    <Printer size={15} aria-hidden="true"/>
    Распечатать урок
  </button>;
}
