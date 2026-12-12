import { CircleDot, Cog, Factory, ShieldCheck, Zap } from 'lucide-react';
import type { CncLessonContent as CncLessonContentData } from '../App';
import './cnc-lesson-content.css';

const typeIcons = [Cog, Factory, CircleDot, Zap];

export function CncLessonContent({
  content,
  whatIsHeading = 'Что такое ЧПУ',
  typesHeading = 'Основные виды',
  applicationsHeading = 'Где применяют в столярном деле',
}: {
  content: CncLessonContentData;
  whatIsHeading?: string;
  typesHeading?: string;
  applicationsHeading?: string;
}) {
  return <div className="cnc-lesson-content">
    <section className="cnc-intro-section">
      <h3>{whatIsHeading}</h3>
      <p>{content.whatIsCnc}</p>
    </section>

    <section aria-labelledby="cnc-types-title">
      <h3 id="cnc-types-title">{typesHeading}</h3>
      <div className="cnc-types-grid">
        {content.types.map((machine, index) => {
          const Icon = typeIcons[index % typeIcons.length];
          return <article className="cnc-type-card" key={machine.name}>
            <div className="cnc-type-heading">
              <span className="cnc-type-icon"><Icon size={19} aria-hidden="true"/></span>
              <h4>{machine.name}</h4>
            </div>
            <p>{machine.description}</p>
            <p className="cnc-best-for"><strong>Подходит для:</strong> {machine.bestFor}</p>
          </article>;
        })}
      </div>
    </section>

    <section className="cnc-applications">
      <h3>{applicationsHeading}</h3>
      <p>{content.applications}</p>
    </section>

    <div className="cnc-pros-cons">
      <section className="cnc-list-card cnc-pros" aria-labelledby="cnc-pros-title">
        <h3 id="cnc-pros-title">Преимущества</h3>
        <ul>{content.pros.map(item => <li key={item}><CircleDot size={14} aria-hidden="true"/><span>{item}</span></li>)}</ul>
      </section>
      <section className="cnc-list-card cnc-cons" aria-labelledby="cnc-cons-title">
        <h3 id="cnc-cons-title">Ограничения</h3>
        <ul>{content.cons.map(item => <li key={item}><CircleDot size={14} aria-hidden="true"/><span>{item}</span></li>)}</ul>
      </section>
    </div>

    {content.safety.length > 0 && <section className="cnc-safety" aria-labelledby="cnc-safety-title">
      <h3 id="cnc-safety-title"><ShieldCheck size={19} aria-hidden="true"/> Безопасность</h3>
      <ul>{content.safety.map(item => <li key={item}>{item}</li>)}</ul>
    </section>}
  </div>;
}
